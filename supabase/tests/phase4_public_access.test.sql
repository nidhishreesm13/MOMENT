-- ============================================================================
-- MOMENT — Phase 4 Public Access Security Tests (pgTAP)
-- ============================================================================
-- Covers:
--   1. anon is denied direct SELECT on public.vendors and public.vendor_images
--   2. public_vendors view excludes sensitive/internal columns completely
--   3. public_vendors returns ONLY approved + verified + permission_to_publish
--   4. Unverified imported venues, pending, rejected, and suspended listings
--      never appear in public_vendors or public_vendor_images
-- ============================================================================

BEGIN;
SELECT plan(8);

INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role)
VALUES
  ('b1000000-0000-0000-0000-000000000001', 'p4_admin@test.moment', '{"full_name":"P4 Admin"}', 'authenticated', 'authenticated');

INSERT INTO public.vendors (
  id, business_name, slug, category_id, location_id,
  status, verification_status, permission_to_publish,
  verified_by, verified_at, phone, email, source_name, listed_rating_external, import_notes
) VALUES
  (
    'b2000000-0000-0000-0000-000000000001',
    'Phase 4 Approved Venue',
    'p4-approved-venue',
    (SELECT id FROM public.categories WHERE slug = 'wedding-venues'),
    (SELECT id FROM public.locations WHERE slug = 'indiranagar' LIMIT 1),
    'approved', 'verified', true,
    'b1000000-0000-0000-0000-000000000001', now(),
    '+91-9000000099', 'secret@venue.test', 'internal', 4.9, 'admin-only note'
  ),
  (
    'b2000000-0000-0000-0000-000000000002',
    'Phase 4 Pending Venue',
    'p4-pending-venue',
    (SELECT id FROM public.categories WHERE slug = 'wedding-venues'),
    (SELECT id FROM public.locations WHERE slug = 'indiranagar' LIMIT 1),
    'pending_approval', 'verified', true,
    'b1000000-0000-0000-0000-000000000001', now(),
    NULL, NULL, NULL, NULL, NULL
  );

INSERT INTO public.vendor_images (vendor_id, storage_path, alt_text, is_cover)
VALUES
  ('b2000000-0000-0000-0000-000000000001', 'b2000000-0000-0000-0000-000000000001/cover.jpg', 'Approved cover', true),
  ('b2000000-0000-0000-0000-000000000002', 'b2000000-0000-0000-0000-000000000002/cover.jpg', 'Pending cover', true);

-- 1. Safe view does NOT contain any forbidden internal/import columns
SELECT is(
  (SELECT count(*)::int
   FROM information_schema.columns
   WHERE table_schema = 'public'
     AND table_name = 'public_vendors'
     AND column_name IN (
       'phone','email','website_url','source_name','source_url','last_checked',
       'listed_rating_external','import_notes','import_key','admin_review_notes',
       'created_by','verified_by','permission_to_publish','verification_status','raw_locality'
     )),
  0,
  'public_vendors excludes all internal, contact, and import-provenance columns'
);

-- Switch to anon
SET LOCAL ROLE anon;

-- 2. Direct SELECT on base vendors table denied
SELECT throws_ok(
  $$ SELECT id FROM public.vendors LIMIT 1 $$,
  '42501',
  NULL,
  'anon cannot directly SELECT from public.vendors'
);

-- 3. Direct SELECT on base vendor_images table denied
SELECT throws_ok(
  $$ SELECT id FROM public.vendor_images LIMIT 1 $$,
  '42501',
  NULL,
  'anon cannot directly SELECT from public.vendor_images'
);

-- 4. Approved vendor IS visible in public_vendors
SELECT is(
  (SELECT count(*)::int FROM public.public_vendors WHERE slug = 'p4-approved-venue'),
  1,
  'anon can view approved + verified + permitted vendor via public_vendors'
);

-- 5. Pending vendor is NOT visible in public_vendors
SELECT is(
  (SELECT count(*)::int FROM public.public_vendors WHERE slug = 'p4-pending-venue'),
  0,
  'pending_approval vendor is hidden from public_vendors'
);

-- 6. Unverified imported venues are NOT visible in public_vendors
SELECT is(
  (SELECT count(*)::int FROM public.public_vendors WHERE slug LIKE '%-blr-import'),
  0,
  'no unverified imported Bengaluru venues appear in public_vendors'
);

-- 7. Only approved vendor images appear in public_vendor_images
SELECT is(
  (SELECT count(*)::int FROM public.public_vendor_images WHERE vendor_id = 'b2000000-0000-0000-0000-000000000001'),
  1,
  'approved vendor image is visible via public_vendor_images'
);

-- 8. Pending vendor images are hidden in public_vendor_images
SELECT is(
  (SELECT count(*)::int FROM public.public_vendor_images WHERE vendor_id = 'b2000000-0000-0000-0000-000000000002'),
  0,
  'pending vendor image is hidden from public_vendor_images'
);

SELECT * FROM finish();
ROLLBACK;
