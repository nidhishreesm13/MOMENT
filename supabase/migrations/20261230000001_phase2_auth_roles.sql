-- ============================================================================
-- MOMENT — Phase 2 Migration: Database Foundation, Auth, Roles, Team Access,
-- Admin Audit Logs, Helper Functions, Signup Trigger & RLS
-- ============================================================================
-- NOTE: Does NOT create `vendors` or `locations` (Phase 3).
--       Phase 3 will add FK constraints for:
--         - profiles.city_id -> locations(id)
--         - vendor_members.vendor_id -> vendors(id)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Enums -------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('customer', 'vendor', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.vendor_member_role AS ENUM ('owner', 'manager', 'staff');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.vendor_member_status AS ENUM ('active', 'invited', 'revoked');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 2. Tables ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  phone text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  granted_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  granted_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);

CREATE TABLE IF NOT EXISTS public.vendor_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  member_role public.vendor_member_role NOT NULL,
  status public.vendor_member_status NOT NULL DEFAULT 'active',
  invited_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (vendor_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_vendor_members_user_id ON public.vendor_members(user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_members_vendor_id ON public.vendor_members(vendor_id);

CREATE TABLE IF NOT EXISTS public.admin_audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (char_length(trim(action)) > 0),
  entity_type text NOT NULL CHECK (char_length(trim(entity_type)) > 0),
  entity_id uuid,
  before_state jsonb,
  after_state jsonb,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_entity
  ON public.admin_audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created_at
  ON public.admin_audit_logs(created_at DESC);

-- 3. Timestamp Helper --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trg_vendor_members_updated_at ON public.vendor_members;
CREATE TRIGGER trg_vendor_members_updated_at
  BEFORE UPDATE ON public.vendor_members
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 4. Security Definer Helper Functions ---------------------------------------
CREATE OR REPLACE FUNCTION public.has_role(_role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = _role
  );
$$;

REVOKE ALL ON FUNCTION public.has_role(public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(public.app_role) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_vendor_member(
  _vendor_id uuid,
  _roles public.vendor_member_role[] DEFAULT ARRAY['owner','manager','staff']::public.vendor_member_role[]
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.vendor_members vm
    WHERE vm.vendor_id = _vendor_id
      AND vm.user_id = auth.uid()
      AND vm.status = 'active'
      AND vm.member_role = ANY(_roles)
  );
$$;

REVOKE ALL ON FUNCTION public.is_vendor_member(uuid, public.vendor_member_role[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_vendor_member(uuid, public.vendor_member_role[]) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.is_vendor_owner(_vendor_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT public.is_vendor_member(
    _vendor_id,
    ARRAY['owner']::public.vendor_member_role[]
  );
$$;

REVOKE ALL ON FUNCTION public.is_vendor_owner(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_vendor_owner(uuid) TO authenticated, service_role;

-- Server/service-role only helper for recording immutable audit entries
CREATE OR REPLACE FUNCTION public.record_admin_audit_log(
  _actor_id uuid,
  _action text,
  _entity_type text,
  _entity_id uuid DEFAULT NULL,
  _before_state jsonb DEFAULT NULL,
  _after_state jsonb DEFAULT NULL,
  _reason text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _log_id uuid;
BEGIN
  INSERT INTO public.admin_audit_logs (
    actor_id, action, entity_type, entity_id, before_state, after_state, reason
  )
  VALUES (
    _actor_id, _action, _entity_type, _entity_id, _before_state, _after_state, _reason
  )
  RETURNING id INTO _log_id;

  RETURN _log_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_admin_audit_log(uuid, text, text, uuid, jsonb, jsonb, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_admin_audit_log(uuid, text, text, uuid, jsonb, jsonb, text)
  TO service_role;

-- 5. Signup Trigger (ALWAYS assigns 'customer' only) -------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    NULLIF(trim(COALESCE(NEW.raw_user_meta_data->>'full_name', '')), ''),
    NEW.email
  )
  ON CONFLICT (id) DO NOTHING;

  -- Strictly ignore any role passed from client metadata.
  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (NEW.id, 'customer'::public.app_role, NULL)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 6. Audit Log Immutability Guard --------------------------------------------
CREATE OR REPLACE FUNCTION public.prevent_audit_log_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RAISE EXCEPTION 'admin_audit_logs is append-only; % is not allowed', TG_OP
    USING ERRCODE = '42501';
END;
$$;

REVOKE ALL ON FUNCTION public.prevent_audit_log_mutation() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_audit_logs_immutable ON public.admin_audit_logs;
CREATE TRIGGER trg_audit_logs_immutable
  BEFORE UPDATE OR DELETE ON public.admin_audit_logs
  FOR EACH ROW EXECUTE FUNCTION public.prevent_audit_log_mutation();

-- 7. Vendor Member Anti-Escalation Guard -------------------------------------
CREATE OR REPLACE FUNCTION public.guard_vendor_member_mutation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Trusted server / migration / admin callers bypass client self-escalation guard.
  -- Using SECURITY INVOKER ensures current_user is the real DB role (cannot be spoofed).
  IF current_user IN ('service_role', 'postgres', 'supabase_admin')
     OR public.has_role('admin') THEN
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF NEW.member_role = 'owner' THEN
      RAISE EXCEPTION 'Vendor ownership cannot be granted directly by client'
        USING ERRCODE = '42501';
    END IF;
    IF NOT public.is_vendor_owner(NEW.vendor_id) THEN
      RAISE EXCEPTION 'Only vendor owners can add team members'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    IF NEW.vendor_id IS DISTINCT FROM OLD.vendor_id
       OR NEW.user_id IS DISTINCT FROM OLD.user_id THEN
      RAISE EXCEPTION 'vendor_id and user_id cannot be reassigned'
        USING ERRCODE = '42501';
    END IF;
    IF OLD.member_role = 'owner' OR NEW.member_role = 'owner' THEN
      RAISE EXCEPTION 'Owner membership cannot be modified directly by client'
        USING ERRCODE = '42501';
    END IF;
    IF OLD.user_id = auth.uid() THEN
      RAISE EXCEPTION 'Team members cannot modify their own role or status'
        USING ERRCODE = '42501';
    END IF;
    IF NOT public.is_vendor_owner(OLD.vendor_id) THEN
      RAISE EXCEPTION 'Only vendor owners can update team members'
        USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
  END IF;

  IF TG_OP = 'DELETE' THEN
    IF OLD.member_role = 'owner' THEN
      RAISE EXCEPTION 'Owner membership cannot be removed directly by client'
        USING ERRCODE = '42501';
    END IF;
    IF NOT public.is_vendor_owner(OLD.vendor_id) THEN
      RAISE EXCEPTION 'Only vendor owners can remove team members'
        USING ERRCODE = '42501';
    END IF;
    RETURN OLD;
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$;

REVOKE ALL ON FUNCTION public.guard_vendor_member_mutation() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_vendor_member_mutation ON public.vendor_members;
CREATE TRIGGER trg_guard_vendor_member_mutation
  BEFORE INSERT OR UPDATE OR DELETE ON public.vendor_members
  FOR EACH ROW EXECUTE FUNCTION public.guard_vendor_member_mutation();

-- 8. Row Level Security & Column-Level Privileges ----------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_audit_logs ENABLE ROW LEVEL SECURITY;

-- Start from deny-all for client roles
REVOKE ALL ON public.profiles, public.user_roles, public.vendor_members, public.admin_audit_logs
  FROM anon, authenticated;

-- profiles: users read/edit own safe columns only; admins read all
GRANT SELECT ON public.profiles TO authenticated;
GRANT UPDATE (full_name, phone, avatar_url) ON public.profiles TO authenticated;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.has_role('admin'));

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- user_roles: read-only to client (own rows or admin). ZERO client write grants.
GRANT SELECT ON public.user_roles TO authenticated;

DROP POLICY IF EXISTS "user_roles_select_own_or_admin" ON public.user_roles;
CREATE POLICY "user_roles_select_own_or_admin"
  ON public.user_roles FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.has_role('admin'));

-- vendor_members: scoped team access; non-owner management by owner/admin only
GRANT SELECT ON public.vendor_members TO authenticated;
GRANT INSERT (vendor_id, user_id, member_role, status, invited_by) ON public.vendor_members TO authenticated;
GRANT UPDATE (member_role, status) ON public.vendor_members TO authenticated;
GRANT DELETE ON public.vendor_members TO authenticated;

DROP POLICY IF EXISTS "vendor_members_select_scoped" ON public.vendor_members;
CREATE POLICY "vendor_members_select_scoped"
  ON public.vendor_members FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_vendor_member(vendor_id)
    OR public.has_role('admin')
  );

DROP POLICY IF EXISTS "vendor_members_insert_owner_or_admin" ON public.vendor_members;
CREATE POLICY "vendor_members_insert_owner_or_admin"
  ON public.vendor_members FOR INSERT
  TO authenticated
  WITH CHECK (
    public.has_role('admin')
    OR (public.is_vendor_owner(vendor_id) AND member_role <> 'owner')
  );

DROP POLICY IF EXISTS "vendor_members_update_owner_or_admin" ON public.vendor_members;
CREATE POLICY "vendor_members_update_owner_or_admin"
  ON public.vendor_members FOR UPDATE
  TO authenticated
  USING (
    public.has_role('admin')
    OR (
      public.is_vendor_owner(vendor_id)
      AND member_role <> 'owner'
      AND user_id <> auth.uid()
    )
  )
  WITH CHECK (
    public.has_role('admin')
    OR (
      public.is_vendor_owner(vendor_id)
      AND member_role <> 'owner'
      AND user_id <> auth.uid()
    )
  );

DROP POLICY IF EXISTS "vendor_members_delete_owner_or_admin" ON public.vendor_members;
CREATE POLICY "vendor_members_delete_owner_or_admin"
  ON public.vendor_members FOR DELETE
  TO authenticated
  USING (
    public.has_role('admin')
    OR (public.is_vendor_owner(vendor_id) AND member_role <> 'owner')
  );

-- admin_audit_logs: admin read-only; append-only via service_role / triggers
GRANT SELECT ON public.admin_audit_logs TO authenticated;

DROP POLICY IF EXISTS "admin_audit_logs_select_admin" ON public.admin_audit_logs;
CREATE POLICY "admin_audit_logs_select_admin"
  ON public.admin_audit_logs FOR SELECT
  TO authenticated
  USING (public.has_role('admin'));
