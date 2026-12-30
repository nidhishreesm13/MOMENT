
-- ============================================================================
-- MOMENT — Bootstrap First Admin
-- LOCAL SUPABASE TESTING ONLY
-- ============================================================================

DO $$
DECLARE
    _target_email TEXT := 'admin@test.com';
    _target_user_id UUID;
BEGIN

    -- 1. Find the registered user
    SELECT id
    INTO _target_user_id
    FROM auth.users
    WHERE LOWER(email) = LOWER(_target_email);

    IF _target_user_id IS NULL THEN
        RAISE EXCEPTION
            'User % not found. Please sign up first.',
            _target_email;
    END IF;

    -- 2. Grant admin role
    INSERT INTO public.user_roles (
        user_id,
        role,
        granted_by
    )
    VALUES (
        _target_user_id,
        'admin'::public.app_role,
        _target_user_id
    )
    ON CONFLICT (user_id, role) DO NOTHING;

    -- 3. Record admin action in audit log
    PERFORM public.record_admin_audit_log(
        _actor_id := _target_user_id,
        _action := 'role.bootstrap_admin',
        _entity_type := 'user_roles',
        _entity_id := _target_user_id,
        _before_state := NULL,
        _after_state := jsonb_build_object(
            'role', 'admin',
            'email', _target_email
        ),
        _reason := 'One-time initial admin bootstrap for local testing'
    );

    RAISE NOTICE
        'Admin role granted to % (user_id: %)',
        _target_email,
        _target_user_id;

END $$;

-- ============================================================================
-- VERIFY ADMIN ROLE
-- ============================================================================

SELECT
    u.id,
    u.email,
    r.role,
    r.granted_by
FROM auth.users u
JOIN public.user_roles r
    ON r.user_id = u.id
WHERE LOWER(u.email) = LOWER('admin@test.com');
