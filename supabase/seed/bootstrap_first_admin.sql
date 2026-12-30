-- ============================================================================
-- MOMENT — One-Time Bootstrap: Grant First Admin Account
-- ============================================================================
-- Run this MANUALLY in the Supabase SQL Editor (Dashboard -> SQL Editor)
-- AFTER signing up with your real email address via /signup.
--
-- NEVER run this from frontend code, and NEVER commit your personal email
-- or UUID into this file.
-- ============================================================================

DO $$
DECLARE
  _target_email text := 'REPLACE_WITH_YOUR_ADMIN_EMAIL@example.com';
  _target_user_id uuid;
BEGIN
  IF _target_email = 'REPLACE_WITH_YOUR_ADMIN_EMAIL@example.com' THEN
    RAISE EXCEPTION 'Replace _target_email with your real signed-up email first.';
  END IF;

  SELECT id INTO _target_user_id
  FROM auth.users
  WHERE lower(email) = lower(_target_email);

  IF _target_user_id IS NULL THEN
    RAISE EXCEPTION 'No auth.users row found for email %. Sign up first.', _target_email;
  END IF;

  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (_target_user_id, 'admin'::public.app_role, _target_user_id)
  ON CONFLICT (user_id, role) DO NOTHING;

  PERFORM public.record_admin_audit_log(
    _actor_id := _target_user_id,
    _action := 'role.bootstrap_admin',
    _entity_type := 'user_roles',
    _entity_id := _target_user_id,
    _before_state := NULL,
    _after_state := jsonb_build_object('role', 'admin', 'email', _target_email),
    _reason := 'One-time initial admin bootstrap via Supabase SQL Editor'
  );

  RAISE NOTICE 'Granted admin role to % (user_id: %)', _target_email, _target_user_id;
END $$;
