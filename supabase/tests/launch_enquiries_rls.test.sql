-- ============================================================================
-- MOMENT — Launch Security Tests: Enquiries & Visit Requests (pgTAP)
-- ============================================================================

BEGIN;
SELECT plan(12);

INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role)
VALUES
  ('c1000000-0000-0000-0000-000000000001', 'l_cust_a@test.moment', '{"full_name":"Cust A"}', 'authenticated', 'authenticated'),
  ('c1000000-0000-0000-0000-000000000002', 'l_cust_b@test.moment', '{"full_name":"Cust B"}', 'authenticated', 'authenticated'),
  ('c1000000-0000-0000-0000-000000000003', 'l_vend_a@test.moment', '{"full_name":"Vend A"}', 'authenticated', 'authenticated'),
  ('c1000000-0000-0000-0000-000000000004', 'l_vend_b@test.moment', '{"full_name":"Vend B"}', 'authenticated', 'authenticated'),
  ('c1000000-0000-0000-0000-000000000005', 'l_admin@test.moment',  '{"full_name":"Admin"}',  'authenticated', 'authenticated');

INSERT INTO public.user_roles (user_id, role)
VALUES
  ('c1000000-0000-0000-0000-000000000003', 'vendor'),
  ('c1000000-0000-0000-0000-000000000004', 'vendor'),
  ('c1000000-0000-0000-0000-000000000005', 'admin');

INSERT INTO public.vendors (
  id, business_name, slug, category_id, status, verification_status,
  permission_to_publish, verified_by, verified_at
) VALUES
  ('c2000000-0000-0000-0000-000000000001', 'Launch Venue A', 'launch-venue-a',
   (SELECT id FROM public.categories WHERE slug = 'wedding-venues'),
   'approved', 'verified', true, 'c1000000-0000-0000-0000-000000000005', now()),
  ('c2000000-0000-0000-0000-000000000002', 'Launch Venue B Draft', 'launch-venue-b-draft',
   (SELECT id FROM public.categories WHERE slug = 'wedding-venues'),
   'draft', 'unverified_import', false, NULL, NULL);

INSERT INTO public.vendor_members (vendor_id, user_id, member_role, status)
VALUES
  ('c2000000-0000-0000-0000-000000000001', 'c1000000-0000-0000-0000-000000000003', 'owner', 'active'),
  ('c2000000-0000-0000-0000-000000000002', 'c1000000-0000-0000-0000-000000000004', 'owner', 'active');

-- 1. anon cannot read enquiries
SET LOCAL ROLE anon;
SELECT throws_ok(
  $$ SELECT id FROM public.enquiries LIMIT 1 $$,
  '42501', NULL,
  'anon cannot read enquiries'
);

-- 2. anon cannot execute submit_enquiry
SELECT throws_ok(
  $$ SELECT public.submit_enquiry('c2000000-0000-0000-0000-000000000001','A','a@b.co','9999999999',true,'Hello there!') $$,
  '42501', NULL,
  'anon cannot submit enquiry'
);

-- Customer A
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claim.sub = 'c1000000-0000-0000-0000-000000000001';
SET LOCAL request.jwt.claim.role = 'authenticated';

-- 3. Consent = false rejected
SELECT throws_ok(
  $$ SELECT public.submit_enquiry('c2000000-0000-0000-0000-000000000001','Cust A','a@test.co','9876543210',false,'Interested in venue date') $$,
  '22023', NULL,
  'Enquiry without consent is rejected'
);

-- 4. Unapproved vendor rejected
SELECT throws_ok(
  $$ SELECT public.submit_enquiry('c2000000-0000-0000-0000-000000000002','Cust A','a@test.co','9876543210',true,'Trying draft vendor') $$,
  '22023', NULL,
  'Enquiry to unapproved/imported vendor is rejected'
);

-- 5. Valid enquiry & visit succeed for Customer A
SELECT lives_ok(
  $$ SELECT public.submit_enquiry('c2000000-0000-0000-0000-000000000001','Cust A','a@test.co','9876543210',true,'Interested in December wedding') $$,
  'Customer A can submit enquiry with consent to approved vendor'
);

SELECT lives_ok(
  $$ SELECT public.submit_visit_request('c2000000-0000-0000-0000-000000000001','Cust A','a@test.co','9876543210',true, now() + interval '3 days', 'site_visit', 'Morning slot') $$,
  'Customer A can submit visit request with consent'
);

-- 6. Customer A cannot directly UPDATE enquiry status
SELECT throws_ok(
  $$ UPDATE public.enquiries SET status = 'closed' $$,
  '42501', NULL,
  'Customer cannot directly update enquiry status'
);

-- 7. Customer B cannot see Customer A's enquiry or visit
SET LOCAL request.jwt.claim.sub = 'c1000000-0000-0000-0000-000000000002';
SELECT is((SELECT count(*)::int FROM public.enquiries), 0, 'Customer B cannot read Customer A enquiry');
SELECT is((SELECT count(*)::int FROM public.booking_visits), 0, 'Customer B cannot read Customer A visit');

-- 8. Vendor B (other vendor) cannot see or update Venue A enquiry
SET LOCAL request.jwt.claim.sub = 'c1000000-0000-0000-0000-000000000004';
SELECT is((SELECT count(*)::int FROM public.enquiries), 0, 'Other vendor cannot read Venue A enquiry');

-- 9. Vendor A CAN see and update status
SET LOCAL request.jwt.claim.sub = 'c1000000-0000-0000-0000-000000000003';
SELECT is((SELECT count(*)::int FROM public.enquiries), 1, 'Vendor A can read Venue A enquiry');
SELECT lives_ok(
  $$ SELECT public.update_enquiry_status((SELECT id FROM public.enquiries LIMIT 1), 'replied', 'Sent brochure') $$,
  'Vendor A can update Venue A enquiry status'
);

SELECT * FROM finish();
ROLLBACK;
