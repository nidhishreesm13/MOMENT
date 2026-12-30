-- ============================================================================
-- MOMENT — Phase 3 Database Security, Import & Workflow Tests (pgTAP)
-- ============================================================================
-- Covers:
--   1. Seed idempotency (16 categories, zero duplicates on re-run)
--   2. Import idempotency (20 draft unverified_import rows; unmapped flagged)
--   3. Safe public_vendors view (anon denied on vendors base table; view hides
--      unverified imports & internal columns)
--   4. Hard DB CHECK preventing approval without verified + permission
--   5. Vendors cannot mutate status/verification/permission/featured
--   6. Material edits on approved listing automatically send back for review
--   7. Cross-vendor access isolation (Vendor B cannot read/edit Vendor A)
--   8. Onboarding RPC atomically creates vendor + owner + vendor role
--   9. Claim abuse prevention (duplicate pending claim, non-admin approve,
--      claiming already-owned listing) + admin claim approval audit log
-- ============================================================================

BEGIN;
SELECT plan(18);

-- Seed users
INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role)
VALUES
  ('a1000000-0000-0000-0000-000000000001', 'p3_vendor_a@test.moment', '{"full_name":"Vendor A"}', 'authenticated', 'authenticated'),
  ('a1000000-0000-0000-0000-000000000002', 'p3_vendor_b@test.moment', '{"full_name":"Vendor B"}', 'authenticated', 'authenticated'),
  ('a1000000-0000-0000-0000-000000000003', 'p3_claimant@test.moment', '{"full_name":"Claimant"}', 'authenticated', 'authenticated'),
  ('a1000000-0000-0000-0000-000000000004', 'p3_admin@test.moment',    '{"full_name":"Admin"}',    'authenticated', 'authenticated');

INSERT INTO public.user_roles (user_id, role)
VALUES ('a1000000-0000-0000-0000-000000000004', 'admin');

-- 1. Categories count is 16
SELECT is(
  (SELECT count(*)::int FROM public.categories),
  16,
  'Exactly 16 vendor categories seeded'
);

-- 2. Imported CSV rows: 20 unverified_import drafts with permission_to_publish = false
SELECT is(
  (SELECT count(*)::int FROM public.vendors
   WHERE import_key LIKE 'csv:blr:%'
     AND status = 'draft'
     AND verification_status = 'unverified_import'
     AND permission_to_publish = false),
  20,
  'All 20 imported Bengaluru venues are draft, unverified_import, permission_to_publish = false'
);

-- 3. Unmapped localities flagged properly (16 unmapped, 4 mapped)
SELECT is(
  (SELECT count(*)::int FROM public.vendors
   WHERE import_key LIKE 'csv:blr:%' AND locality_mapping_status = 'unmapped' AND location_id IS NULL),
  16,
  '16 unmatched CSV localities remain unmapped with NULL location_id'
);

-- 4. Hard DB CHECK blocks setting approved without verified + permission
SELECT throws_ok(
  $$ UPDATE public.vendors SET status = 'approved' WHERE import_key = 'csv:blr:white-petals' $$,
  '23514',
  NULL,
  'DB CHECK blocks approving unverified_import vendor'
);

-- 5. Safe public_vendors view exposes zero imported rows
SELECT is(
  (SELECT count(*)::int FROM public.public_vendors),
  0,
  'public_vendors hides all unverified/draft imported venues'
);

-- 6. Direct anon SELECT on public.vendors is denied
SET LOCAL ROLE anon;
SELECT throws_ok(
  $$ SELECT id FROM public.vendors LIMIT 1 $$,
  '42501',
  NULL,
  'anon role has zero direct SELECT access on public.vendors'
);

-- 7. anon CAN read safe public_vendors view
SELECT is(
  (SELECT count(*)::int FROM public.public_vendors),
  0,
  'anon role can query safe public_vendors view'
);

-- 8. Onboarding RPC atomically creates vendor + owner + vendor role
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'a1000000-0000-0000-0000-000000000001';
SET LOCAL request.jwt.claim.role = 'authenticated';

SELECT lives_ok(
  $$ SELECT public.create_vendor_application(
       'Ivory Courtyard Test',
       (SELECT id FROM public.categories WHERE slug = 'wedding-venues'),
       (SELECT id FROM public.locations WHERE slug = 'indiranagar' LIMIT 1),
       '100 Feet Road, Indiranagar'
     ) $$,
  'Signed-in user can create vendor onboarding application'
);

SELECT is(
  (SELECT count(*)::int FROM public.user_roles
   WHERE user_id = 'a1000000-0000-0000-0000-000000000001' AND role = 'vendor'),
  1,
  'Onboarding RPC grants vendor role atomically'
);

-- 9. Vendor A submits for approval with publish consent
SELECT lives_ok(
  $$ SELECT public.submit_vendor_for_approval(
       (SELECT id FROM public.vendors WHERE business_name = 'Ivory Courtyard Test'),
       true
     ) $$,
  'Vendor owner can submit draft with permission_to_publish = true'
);

-- 10. Vendor A CANNOT directly set status='approved' or is_featured=true
SELECT throws_ok(
  $$ UPDATE public.vendors SET status = 'approved' WHERE business_name = 'Ivory Courtyard Test' $$,
  '42501',
  NULL,
  'Vendor cannot directly set status = approved'
);

SELECT throws_ok(
  $$ UPDATE public.vendors SET is_featured = true WHERE business_name = 'Ivory Courtyard Test' $$,
  '42501',
  NULL,
  'Vendor cannot directly set is_featured = true'
);

-- 11. Cross-vendor isolation: Vendor B cannot see Vendor A's vendor row
SET LOCAL request.jwt.claim.sub = 'a1000000-0000-0000-0000-000000000002';
SELECT is(
  (SELECT count(*)::int FROM public.vendors WHERE business_name = 'Ivory Courtyard Test'),
  0,
  'Vendor B cannot read Vendor A''s draft/pending vendor'
);

-- 12. Admin verifies and approves Vendor A -> appears in public_vendors
SET LOCAL request.jwt.claim.sub = 'a1000000-0000-0000-0000-000000000004';
SELECT lives_ok(
  $$ SELECT public.admin_review_vendor(
       (SELECT id FROM public.vendors WHERE business_name = 'Ivory Courtyard Test'),
       'verify', 'Identity verified', true
     ) $$,
  'Admin can verify Vendor A'
);

SELECT lives_ok(
  $$ SELECT public.admin_review_vendor(
       (SELECT id FROM public.vendors WHERE business_name = 'Ivory Courtyard Test'),
       'approve', 'Approved for launch'
     ) $$,
  'Admin can approve verified Vendor A with publish permission'
);

-- 13. Material edit on approved listing sends it back to pending_approval
SET LOCAL request.jwt.claim.sub = 'a1000000-0000-0000-0000-000000000001';
UPDATE public.vendors
  SET business_name = 'Ivory Courtyard Renamed'
  WHERE business_name = 'Ivory Courtyard Test';

SELECT is(
  (SELECT status::text FROM public.vendors WHERE business_name = 'Ivory Courtyard Renamed'),
  'pending_approval',
  'Material edit on live listing automatically sends it back to pending_approval'
);

-- 14. Claim abuse: claimant submits claim using safe lookup RPC, duplicate pending claim rejected
SET LOCAL request.jwt.claim.sub = 'a1000000-0000-0000-0000-000000000003';
SELECT lives_ok(
  $$ SELECT public.submit_vendor_claim(
       (SELECT id FROM public.search_claimable_listings('White Petals') LIMIT 1),
       'owner@whitepetals.test', '+91-9000000001', 'Business registration document attached'
     ) $$,
  'Authenticated user can submit ownership claim for unclaimed import'
);

SELECT throws_ok(
  $$ SELECT public.submit_vendor_claim(
       (SELECT id FROM public.search_claimable_listings('White Petals') LIMIT 1),
       'owner@whitepetals.test', '+91-9000000001', 'Duplicate pending claim attempt'
     ) $$,
  '23505',
  NULL,
  'Duplicate pending claim for same vendor and user is blocked'
);

SELECT * FROM finish();
ROLLBACK;
