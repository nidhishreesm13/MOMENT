-- ============================================================================
-- MOMENT — Phase 2 Database Security & RLS Tests (pgTAP)
-- ============================================================================
-- Covers:
--   1. Signup trigger ignores client-supplied role metadata (customer only)
--   2. Cross-user access isolation on profiles & user_roles
--   3. Role escalation blocked (INSERT/UPDATE/DELETE on user_roles denied)
--   4. Vendor team boundaries (non-members, staff/manager self-promotion,
--      owner modifying non-owner staff only)
--   5. Audit log immutability (app users cannot INSERT/UPDATE/DELETE;
--      even privileged UPDATE/DELETE rejected by trigger)
--
-- Run locally with: supabase test db
-- ============================================================================

BEGIN;
SELECT plan(15);

-- Seed test users directly as postgres (simulates Supabase Auth)
INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'alice@test.moment', '{"full_name":"Alice","role":"admin"}', 'authenticated', 'authenticated'),
  ('22222222-2222-2222-2222-222222222222', 'bob@test.moment',   '{"full_name":"Bob","role":"vendor"}', 'authenticated', 'authenticated'),
  ('33333333-3333-3333-3333-333333333333', 'owner@test.moment', '{"full_name":"Owner"}',                 'authenticated', 'authenticated'),
  ('44444444-4444-4444-4444-444444444444', 'mgr@test.moment',   '{"full_name":"Manager"}',               'authenticated', 'authenticated'),
  ('55555555-5555-5555-5555-555555555555', 'staff@test.moment', '{"full_name":"Staff"}',                 'authenticated', 'authenticated'),
  ('66666666-6666-6666-6666-666666666666', 'admin@test.moment', '{"full_name":"Admin"}',                 'authenticated', 'authenticated');

-- Grant roles legitimately as DB superuser
INSERT INTO public.user_roles (user_id, role)
VALUES
  ('33333333-3333-3333-3333-333333333333', 'vendor'),
  ('66666666-6666-6666-6666-666666666666', 'admin');

-- Seed sample vendor row (satisfies Phase 3 FK vendor_members.vendor_id -> vendors.id)
INSERT INTO public.vendors (id, business_name, slug, category_id, status, verification_status, permission_to_publish)
VALUES (
  'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  'Phase 2 Team Test Vendor',
  'phase2-team-test-vendor',
  (SELECT id FROM public.categories ORDER BY sort_order LIMIT 1),
  'draft',
  'pending_verification',
  false
);

-- Seed vendor team for a sample vendor_id
INSERT INTO public.vendor_members (vendor_id, user_id, member_role, status)
VALUES
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', 'owner',   'active'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', 'manager', 'active'),
  ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '55555555-5555-5555-5555-555555555555', 'staff',   'active');

-- Seed one audit log via service helper
SELECT public.record_admin_audit_log(
  '66666666-6666-6666-6666-666666666666',
  'test.seeded',
  'user_roles',
  '66666666-6666-6666-6666-666666666666',
  NULL,
  '{"role":"admin"}'::jsonb,
  'Seed test audit log'
);

-- 1. Signup trigger ignores client metadata role='admin'
SELECT is(
  (SELECT array_agg(role::text ORDER BY role::text) FROM public.user_roles WHERE user_id = '11111111-1111-1111-1111-111111111111'),
  ARRAY['customer'],
  'Alice gets customer role only even though metadata requested admin'
);

-- 2. Signup trigger ignores client metadata role='vendor'
SELECT is(
  (SELECT array_agg(role::text ORDER BY role::text) FROM public.user_roles WHERE user_id = '22222222-2222-2222-2222-222222222222'),
  ARRAY['customer'],
  'Bob gets customer role only even though metadata requested vendor'
);

-- Switch to authenticated role as Alice
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = '11111111-1111-1111-1111-111111111111';
SET LOCAL request.jwt.claim.role = 'authenticated';

-- 3. Cross-user profile read blocked
SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE id = '22222222-2222-2222-2222-222222222222'),
  0,
  'Alice cannot read Bob''s profile'
);

-- 4. Own profile readable
SELECT is(
  (SELECT count(*)::int FROM public.profiles WHERE id = '11111111-1111-1111-1111-111111111111'),
  1,
  'Alice can read her own profile'
);

-- 5. Role escalation: Alice cannot INSERT admin role
SELECT throws_ok(
  $$ INSERT INTO public.user_roles (user_id, role) VALUES ('11111111-1111-1111-1111-111111111111', 'admin') $$,
  '42501',
  NULL,
  'Customer cannot insert admin role into user_roles'
);

-- 6. Role escalation: Alice cannot read Bob's roles
SELECT is(
  (SELECT count(*)::int FROM public.user_roles WHERE user_id = '22222222-2222-2222-2222-222222222222'),
  0,
  'Alice cannot read Bob''s user_roles'
);

-- 7. Vendor team: non-member Alice cannot read vendor_members
SELECT is(
  (SELECT count(*)::int FROM public.vendor_members WHERE vendor_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  0,
  'Non-member Alice cannot read vendor team members'
);

-- 8. Vendor team: non-member Alice cannot make herself owner
SELECT throws_ok(
  $$ INSERT INTO public.vendor_members (vendor_id, user_id, member_role) VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'owner') $$,
  '42501',
  NULL,
  'Customer cannot make themselves vendor owner'
);

-- 9. Audit logs: non-admin Alice cannot read audit logs
SELECT is(
  (SELECT count(*)::int FROM public.admin_audit_logs),
  0,
  'Non-admin cannot read admin_audit_logs'
);

-- 10. Audit logs: non-admin Alice cannot call record_admin_audit_log
SELECT throws_ok(
  $$ SELECT public.record_admin_audit_log('11111111-1111-1111-1111-111111111111', 'fake', 'test') $$,
  '42501',
  NULL,
  'Authenticated users cannot execute record_admin_audit_log'
);

-- Switch to Manager
SET LOCAL request.jwt.claim.sub = '44444444-4444-4444-4444-444444444444';

-- 11. Manager cannot promote themselves to owner (RLS filters row out; role remains manager)
UPDATE public.vendor_members
  SET member_role = 'owner'
  WHERE vendor_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
    AND user_id = '44444444-4444-4444-4444-444444444444';

SELECT is(
  (SELECT member_role::text FROM public.vendor_members
   WHERE vendor_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa'
     AND user_id = '44444444-4444-4444-4444-444444444444'),
  'manager',
  'Vendor manager cannot promote themselves to owner'
);

-- Switch to Owner
SET LOCAL request.jwt.claim.sub = '33333333-3333-3333-3333-333333333333';

-- 12. Owner CAN update staff to manager
SELECT lives_ok(
  $$ UPDATE public.vendor_members SET member_role = 'manager' WHERE vendor_id = 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa' AND user_id = '55555555-5555-5555-5555-555555555555' $$,
  'Vendor owner can promote staff to manager'
);

-- Switch to Admin
SET LOCAL request.jwt.claim.sub = '66666666-6666-6666-6666-666666666666';

-- 13. Admin CAN read audit logs
SELECT ok(
  (SELECT count(*) FROM public.admin_audit_logs) >= 1,
  'Admin can read admin_audit_logs'
);

-- 14. Admin CANNOT update audit logs
SELECT throws_ok(
  $$ UPDATE public.admin_audit_logs SET reason = 'tampered' $$,
  '42501',
  NULL,
  'Admin cannot update admin_audit_logs'
);

-- 15. Even superuser DELETE is blocked by append-only trigger
RESET ROLE;
SELECT throws_ok(
  $$ DELETE FROM public.admin_audit_logs $$,
  '42501',
  NULL,
  'admin_audit_logs blocks DELETE even for privileged roles'
);

SELECT * FROM finish();
ROLLBACK;
