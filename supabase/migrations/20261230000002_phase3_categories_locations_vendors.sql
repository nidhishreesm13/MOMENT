-- ============================================================================
-- MOMENT — Phase 3 Migration: Categories, Locations, Vendors, Safe Public
-- View, Claim Requests, Storage Buckets, Approval/Re-Approval Rules & RPCs
-- ============================================================================

-- 1. Enums -------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.location_level AS ENUM ('country', 'state', 'city', 'zone', 'locality');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.vendor_status AS ENUM ('draft', 'pending_approval', 'approved', 'rejected', 'suspended');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.vendor_verification_status AS ENUM ('unverified_import', 'pending_verification', 'verified');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.claim_request_status AS ENUM ('pending', 'approved', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 2. Categories & Locations --------------------------------------------------
CREATE TABLE IF NOT EXISTS public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  icon_name text,
  cover_image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_categories_updated_at ON public.categories;
CREATE TRIGGER trg_categories_updated_at
  BEFORE UPDATE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.locations(id) ON DELETE RESTRICT,
  level public.location_level NOT NULL,
  name text NOT NULL,
  slug text NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_locations_root_slug
  ON public.locations(slug) WHERE parent_id IS NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_locations_child_slug
  ON public.locations(parent_id, slug) WHERE parent_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_locations_parent_id ON public.locations(parent_id);
CREATE INDEX IF NOT EXISTS idx_locations_level ON public.locations(level);

DROP TRIGGER IF EXISTS trg_locations_updated_at ON public.locations;
CREATE TRIGGER trg_locations_updated_at
  BEFORE UPDATE ON public.locations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Deferred FK from Phase 2: profiles.city_id -> locations(id)
DO $$ BEGIN
  ALTER TABLE public.profiles ADD COLUMN city_id uuid REFERENCES public.locations(id) ON DELETE SET NULL;
EXCEPTION WHEN duplicate_column THEN NULL;
END $$;

-- 3. Vendors Table -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  business_name text NOT NULL CHECK (char_length(trim(business_name)) >= 2),
  slug text NOT NULL UNIQUE,
  category_id uuid NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  location_id uuid REFERENCES public.locations(id) ON DELETE SET NULL,
  raw_locality text,
  locality_mapping_status text NOT NULL DEFAULT 'mapped'
    CHECK (locality_mapping_status IN ('mapped', 'unmapped')),
  address text,
  phone text,
  email text,
  website_url text,
  description text,
  venue_types text[] NOT NULL DEFAULT '{}',
  guest_capacity_min integer CHECK (guest_capacity_min IS NULL OR guest_capacity_min >= 0),
  guest_capacity_max integer CHECK (guest_capacity_max IS NULL OR guest_capacity_max >= 0),
  veg_price_per_plate numeric(12,2) CHECK (veg_price_per_plate IS NULL OR veg_price_per_plate >= 0),
  nonveg_price_per_plate numeric(12,2) CHECK (nonveg_price_per_plate IS NULL OR nonveg_price_per_plate >= 0),
  starting_price numeric(12,2) CHECK (starting_price IS NULL OR starting_price >= 0),
  rooms_count integer CHECK (rooms_count IS NULL OR rooms_count >= 0),
  allow_concurrent_bookings boolean NOT NULL DEFAULT false,
  -- Governance & publication gates (protected; never client-editable)
  status public.vendor_status NOT NULL DEFAULT 'draft',
  verification_status public.vendor_verification_status NOT NULL DEFAULT 'pending_verification',
  permission_to_publish boolean NOT NULL DEFAULT false,
  publisher_consent_at timestamptz,
  publisher_consent_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  verified_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  verified_at timestamptz,
  is_featured boolean NOT NULL DEFAULT false,
  admin_review_notes text,
  -- Admin-only import provenance (excluded from public_vendors view)
  source_name text,
  source_url text,
  last_checked date,
  listed_rating_external numeric(3,2),
  import_notes text,
  import_key text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- Hard DB invariant: cannot approve without verified status & publish permission
  CONSTRAINT chk_vendor_approval_gate CHECK (
    status <> 'approved'
    OR (
      verification_status = 'verified'
      AND permission_to_publish = true
      AND verified_by IS NOT NULL
      AND verified_at IS NOT NULL
    )
  ),
  CONSTRAINT chk_vendor_capacity_range CHECK (
    guest_capacity_min IS NULL
    OR guest_capacity_max IS NULL
    OR guest_capacity_max >= guest_capacity_min
  )
);

CREATE INDEX IF NOT EXISTS idx_vendors_status ON public.vendors(status);
CREATE INDEX IF NOT EXISTS idx_vendors_category_id ON public.vendors(category_id);
CREATE INDEX IF NOT EXISTS idx_vendors_location_id ON public.vendors(location_id);
CREATE INDEX IF NOT EXISTS idx_vendors_verification_status ON public.vendors(verification_status);

DROP TRIGGER IF EXISTS trg_vendors_updated_at ON public.vendors;
CREATE TRIGGER trg_vendors_updated_at
  BEFORE UPDATE ON public.vendors
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Deferred FK from Phase 2: vendor_members.vendor_id -> vendors(id)
DO $$ BEGIN
  ALTER TABLE public.vendor_members
    ADD CONSTRAINT fk_vendor_members_vendor_id
    FOREIGN KEY (vendor_id) REFERENCES public.vendors(id) ON DELETE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 4. Vendor Images -----------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.vendor_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  storage_path text NOT NULL UNIQUE,
  alt_text text,
  sort_order integer NOT NULL DEFAULT 0,
  is_cover boolean NOT NULL DEFAULT false,
  file_size_bytes integer CHECK (file_size_bytes IS NULL OR (file_size_bytes > 0 AND file_size_bytes <= 5242880)),
  mime_type text CHECK (mime_type IS NULL OR mime_type IN ('image/jpeg', 'image/png', 'image/webp')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_vendor_images_vendor_id ON public.vendor_images(vendor_id);

-- 5. Vendor Claim Requests (for unverified imports; admin approval required) -
CREATE TABLE IF NOT EXISTS public.vendor_claim_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  requester_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_email text NOT NULL,
  business_phone text NOT NULL,
  proof_notes text NOT NULL CHECK (char_length(trim(proof_notes)) >= 10),
  proof_document_path text,
  status public.claim_request_status NOT NULL DEFAULT 'pending',
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamptz,
  admin_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_claim_pending_per_user_vendor
  ON public.vendor_claim_requests(vendor_id, requester_user_id)
  WHERE status = 'pending';

DROP TRIGGER IF EXISTS trg_claim_requests_updated_at ON public.vendor_claim_requests;
CREATE TRIGGER trg_claim_requests_updated_at
  BEFORE UPDATE ON public.vendor_claim_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 6. Material-Edit Re-Approval Trigger on Live Vendors -----------------------
CREATE OR REPLACE FUNCTION public.guard_vendor_material_edit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  -- Trusted server / migration / admin callers manage status explicitly
  IF current_user IN ('service_role', 'postgres', 'supabase_admin')
     OR public.has_role('admin') THEN
    RETURN NEW;
  END IF;

  -- Vendors cannot directly mutate governance / provenance fields
  IF NEW.status IS DISTINCT FROM OLD.status
     OR NEW.verification_status IS DISTINCT FROM OLD.verification_status
     OR NEW.permission_to_publish IS DISTINCT FROM OLD.permission_to_publish
     OR NEW.verified_by IS DISTINCT FROM OLD.verified_by
     OR NEW.verified_at IS DISTINCT FROM OLD.verified_at
     OR NEW.is_featured IS DISTINCT FROM OLD.is_featured
     OR NEW.admin_review_notes IS DISTINCT FROM OLD.admin_review_notes
     OR NEW.source_name IS DISTINCT FROM OLD.source_name
     OR NEW.source_url IS DISTINCT FROM OLD.source_url
     OR NEW.last_checked IS DISTINCT FROM OLD.last_checked
     OR NEW.listed_rating_external IS DISTINCT FROM OLD.listed_rating_external
     OR NEW.import_notes IS DISTINCT FROM OLD.import_notes
     OR NEW.import_key IS DISTINCT FROM OLD.import_key THEN
    RAISE EXCEPTION 'Protected vendor governance fields cannot be modified directly'
      USING ERRCODE = '42501';
  END IF;

  -- Material edits on a live listing automatically send it back for review
  IF OLD.status = 'approved' AND (
       NEW.business_name IS DISTINCT FROM OLD.business_name
       OR NEW.category_id IS DISTINCT FROM OLD.category_id
       OR NEW.location_id IS DISTINCT FROM OLD.location_id
       OR NEW.address IS DISTINCT FROM OLD.address
     ) THEN
    NEW.status := 'pending_approval';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.guard_vendor_material_edit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_guard_vendor_material_edit ON public.vendors;
CREATE TRIGGER trg_guard_vendor_material_edit
  BEFORE UPDATE ON public.vendors
  FOR EACH ROW EXECUTE FUNCTION public.guard_vendor_material_edit();

-- Audit log for automatic re-approval transitions (needs SECURITY DEFINER to write audit log)
CREATE OR REPLACE FUNCTION public.log_vendor_reapproval_trigger()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF OLD.status = 'approved' AND NEW.status = 'pending_approval' THEN
    PERFORM public.record_admin_audit_log(
      _actor_id := auth.uid(),
      _action := 'vendor.reapproval_required',
      _entity_type := 'vendors',
      _entity_id := NEW.id,
      _before_state := jsonb_build_object(
        'status', OLD.status,
        'business_name', OLD.business_name,
        'category_id', OLD.category_id,
        'location_id', OLD.location_id,
        'address', OLD.address
      ),
      _after_state := jsonb_build_object(
        'status', NEW.status,
        'business_name', NEW.business_name,
        'category_id', NEW.category_id,
        'location_id', NEW.location_id,
        'address', NEW.address
      ),
      _reason := 'Material edit on approved listing triggered automatic re-approval'
    );
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.log_vendor_reapproval_trigger() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_log_vendor_reapproval ON public.vendors;
CREATE TRIGGER trg_log_vendor_reapproval
  AFTER UPDATE ON public.vendors
  FOR EACH ROW EXECUTE FUNCTION public.log_vendor_reapproval_trigger();

-- 7. Safe Public Views (NO direct anon access to base vendors table!) --------
CREATE OR REPLACE VIEW public.public_vendors
WITH (security_invoker = false) AS
SELECT
  v.id,
  v.slug,
  v.business_name,
  v.category_id,
  v.location_id,
  v.address,
  v.description,
  v.venue_types,
  v.guest_capacity_min,
  v.guest_capacity_max,
  v.veg_price_per_plate,
  v.nonveg_price_per_plate,
  v.starting_price,
  v.rooms_count,
  v.is_featured,
  v.verified_at
FROM public.vendors v
WHERE v.status = 'approved'
  AND v.verification_status = 'verified'
  AND v.permission_to_publish = true;

CREATE OR REPLACE VIEW public.public_vendor_images
WITH (security_invoker = false) AS
SELECT
  vi.id,
  vi.vendor_id,
  vi.storage_path,
  vi.alt_text,
  vi.sort_order,
  vi.is_cover
FROM public.vendor_images vi
INNER JOIN public.vendors v ON v.id = vi.vendor_id
WHERE v.status = 'approved'
  AND v.verification_status = 'verified'
  AND v.permission_to_publish = true;

-- 8. Row Level Security & Column-Level Privileges ----------------------------
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_claim_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.categories, public.locations, public.vendors, public.vendor_images, public.vendor_claim_requests
  FROM anon, authenticated;

-- categories & locations: public read active; admin full CRUD
GRANT SELECT ON public.categories, public.locations TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories, public.locations TO authenticated;

DROP POLICY IF EXISTS "categories_select_active_or_admin" ON public.categories;
CREATE POLICY "categories_select_active_or_admin"
  ON public.categories FOR SELECT
  USING (is_active = true OR public.has_role('admin'));

DROP POLICY IF EXISTS "categories_admin_write" ON public.categories;
CREATE POLICY "categories_admin_write"
  ON public.categories FOR ALL
  TO authenticated
  USING (public.has_role('admin'))
  WITH CHECK (public.has_role('admin'));

DROP POLICY IF EXISTS "locations_select_active_or_admin" ON public.locations;
CREATE POLICY "locations_select_active_or_admin"
  ON public.locations FOR SELECT
  USING (is_active = true OR public.has_role('admin'));

DROP POLICY IF EXISTS "locations_admin_write" ON public.locations;
CREATE POLICY "locations_admin_write"
  ON public.locations FOR ALL
  TO authenticated
  USING (public.has_role('admin'))
  WITH CHECK (public.has_role('admin'));

-- vendors: NO direct anon access! Authenticated only sees own team rows or admin.
GRANT SELECT ON public.vendors TO authenticated;
GRANT UPDATE (
  business_name, category_id, location_id, address, phone, email,
  website_url, description, venue_types, guest_capacity_min, guest_capacity_max,
  veg_price_per_plate, nonveg_price_per_plate, starting_price, rooms_count
) ON public.vendors TO authenticated;

DROP POLICY IF EXISTS "vendors_select_member_or_admin" ON public.vendors;
CREATE POLICY "vendors_select_member_or_admin"
  ON public.vendors FOR SELECT
  TO authenticated
  USING (
    public.is_vendor_member(id)
    OR public.has_role('admin')
  );

DROP POLICY IF EXISTS "vendors_update_owner_manager_or_admin" ON public.vendors;
CREATE POLICY "vendors_update_owner_manager_or_admin"
  ON public.vendors FOR UPDATE
  TO authenticated
  USING (
    public.is_vendor_member(id, ARRAY['owner','manager']::public.vendor_member_role[])
    OR public.has_role('admin')
  )
  WITH CHECK (
    public.is_vendor_member(id, ARRAY['owner','manager']::public.vendor_member_role[])
    OR public.has_role('admin')
  );

-- Safe public views: open read to anon & authenticated
GRANT SELECT ON public.public_vendors, public.public_vendor_images TO anon, authenticated;

-- vendor_images: team read/manage own vendor's images; admin full CRUD
GRANT SELECT, INSERT, UPDATE, DELETE ON public.vendor_images TO authenticated;

DROP POLICY IF EXISTS "vendor_images_select_member_or_admin" ON public.vendor_images;
CREATE POLICY "vendor_images_select_member_or_admin"
  ON public.vendor_images FOR SELECT
  TO authenticated
  USING (public.is_vendor_member(vendor_id) OR public.has_role('admin'));

DROP POLICY IF EXISTS "vendor_images_write_owner_manager_or_admin" ON public.vendor_images;
CREATE POLICY "vendor_images_write_owner_manager_or_admin"
  ON public.vendor_images FOR ALL
  TO authenticated
  USING (
    public.is_vendor_member(vendor_id, ARRAY['owner','manager']::public.vendor_member_role[])
    OR public.has_role('admin')
  )
  WITH CHECK (
    public.is_vendor_member(vendor_id, ARRAY['owner','manager']::public.vendor_member_role[])
    OR public.has_role('admin')
  );

-- vendor_claim_requests: requester reads own; admin reads all; writes via RPC only
GRANT SELECT ON public.vendor_claim_requests TO authenticated;

DROP POLICY IF EXISTS "claim_requests_select_own_or_admin" ON public.vendor_claim_requests;
CREATE POLICY "claim_requests_select_own_or_admin"
  ON public.vendor_claim_requests FOR SELECT
  TO authenticated
  USING (requester_user_id = auth.uid() OR public.has_role('admin'));

-- 9. Secure Server-Side RPCs -------------------------------------------------
-- Utility: safe slug generator
CREATE OR REPLACE FUNCTION public.slugify_text(_input text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT trim(both '-' from regexp_replace(lower(coalesce(_input, '')), '[^a-z0-9]+', '-', 'g'));
$$;

-- A. Signed-in user submits a business -> atomically creates vendor (draft),
--    grants owner membership AND grants vendor role together.
CREATE OR REPLACE FUNCTION public.create_vendor_application(
  _business_name text,
  _category_id uuid,
  _location_id uuid,
  _address text DEFAULT NULL,
  _phone text DEFAULT NULL,
  _email text DEFAULT NULL,
  _website_url text DEFAULT NULL,
  _description text DEFAULT NULL,
  _guest_capacity_min integer DEFAULT NULL,
  _guest_capacity_max integer DEFAULT NULL,
  _veg_price_per_plate numeric DEFAULT NULL,
  _nonveg_price_per_plate numeric DEFAULT NULL,
  _starting_price numeric DEFAULT NULL,
  _rooms_count integer DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _base_slug text;
  _final_slug text;
  _vendor_id uuid;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF char_length(trim(COALESCE(_business_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Business name must be at least 2 characters' USING ERRCODE = '22023';
  END IF;

  _base_slug := public.slugify_text(_business_name);
  IF _base_slug = '' THEN
    _base_slug := 'vendor';
  END IF;
  _final_slug := _base_slug || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 6);

  INSERT INTO public.vendors (
    created_by, business_name, slug, category_id, location_id,
    address, phone, email, website_url, description,
    guest_capacity_min, guest_capacity_max,
    veg_price_per_plate, nonveg_price_per_plate, starting_price, rooms_count,
    status, verification_status, permission_to_publish, locality_mapping_status
  )
  VALUES (
    _uid, trim(_business_name), _final_slug, _category_id, _location_id,
    NULLIF(trim(COALESCE(_address, '')), ''),
    NULLIF(trim(COALESCE(_phone, '')), ''),
    NULLIF(trim(COALESCE(_email, '')), ''),
    NULLIF(trim(COALESCE(_website_url, '')), ''),
    NULLIF(trim(COALESCE(_description, '')), ''),
    _guest_capacity_min, _guest_capacity_max,
    _veg_price_per_plate, _nonveg_price_per_plate, _starting_price, _rooms_count,
    'draft', 'pending_verification', false, 'mapped'
  )
  RETURNING id INTO _vendor_id;

  -- Atomically grant owner membership and vendor role together
  INSERT INTO public.vendor_members (vendor_id, user_id, member_role, status, invited_by)
  VALUES (_vendor_id, _uid, 'owner', 'active', _uid);

  INSERT INTO public.user_roles (user_id, role, granted_by)
  VALUES (_uid, 'vendor', _uid)
  ON CONFLICT (user_id, role) DO NOTHING;

  PERFORM public.record_admin_audit_log(
    _actor_id := _uid,
    _action := 'vendor.application_created',
    _entity_type := 'vendors',
    _entity_id := _vendor_id,
    _before_state := NULL,
    _after_state := jsonb_build_object('business_name', trim(_business_name), 'status', 'draft'),
    _reason := 'Vendor onboarding draft created'
  );

  RETURN _vendor_id;
END;
$$;

REVOKE ALL ON FUNCTION public.create_vendor_application(text, uuid, uuid, text, text, text, text, text, integer, integer, numeric, numeric, numeric, integer)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_vendor_application(text, uuid, uuid, text, text, text, text, text, integer, integer, numeric, numeric, numeric, integer)
  TO authenticated, service_role;

-- B. Owner submits draft for admin approval (records publish consent)
CREATE OR REPLACE FUNCTION public.submit_vendor_for_approval(
  _vendor_id uuid,
  _permission_to_publish boolean
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _v public.vendors%ROWTYPE;
BEGIN
  IF _uid IS NULL OR NOT public.is_vendor_owner(_vendor_id) THEN
    RAISE EXCEPTION 'Only the vendor owner can submit for approval' USING ERRCODE = '42501';
  END IF;

  IF NOT COALESCE(_permission_to_publish, false) THEN
    RAISE EXCEPTION 'Permission to publish is required before submitting' USING ERRCODE = '22023';
  END IF;

  SELECT * INTO _v FROM public.vendors WHERE id = _vendor_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Vendor not found' USING ERRCODE = 'P0002';
  END IF;

  IF _v.status NOT IN ('draft', 'rejected') THEN
    RAISE EXCEPTION 'Only draft or rejected listings can be submitted for approval' USING ERRCODE = '22023';
  END IF;

  UPDATE public.vendors
  SET
    status = 'pending_approval',
    permission_to_publish = true,
    publisher_consent_at = now(),
    publisher_consent_by = _uid
  WHERE id = _vendor_id;

  PERFORM public.record_admin_audit_log(
    _actor_id := _uid,
    _action := 'vendor.submitted_for_approval',
    _entity_type := 'vendors',
    _entity_id := _vendor_id,
    _before_state := jsonb_build_object('status', _v.status),
    _after_state := jsonb_build_object('status', 'pending_approval', 'permission_to_publish', true),
    _reason := 'Owner submitted vendor for admin review'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_vendor_for_approval(uuid, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_vendor_for_approval(uuid, boolean) TO authenticated, service_role;

-- C. Signed-in user submits a claim request for an unclaimed imported listing
CREATE OR REPLACE FUNCTION public.submit_vendor_claim(
  _vendor_id uuid,
  _business_email text,
  _business_phone text,
  _proof_notes text,
  _proof_document_path text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _v public.vendors%ROWTYPE;
  _has_owner boolean;
  _claim_id uuid;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO _v FROM public.vendors WHERE id = _vendor_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Vendor listing not found' USING ERRCODE = 'P0002';
  END IF;

  IF _v.verification_status <> 'unverified_import' THEN
    RAISE EXCEPTION 'Only unverified imported listings can be claimed' USING ERRCODE = '22023';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.vendor_members vm
    WHERE vm.vendor_id = _vendor_id AND vm.member_role = 'owner' AND vm.status = 'active'
  ) INTO _has_owner;

  IF _has_owner THEN
    RAISE EXCEPTION 'This listing already has a verified owner' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.vendor_claim_requests (
    vendor_id, requester_user_id, business_email, business_phone, proof_notes, proof_document_path
  )
  VALUES (
    _vendor_id, _uid, trim(_business_email), trim(_business_phone), trim(_proof_notes), _proof_document_path
  )
  RETURNING id INTO _claim_id;

  PERFORM public.record_admin_audit_log(
    _actor_id := _uid,
    _action := 'vendor.claim_submitted',
    _entity_type := 'vendor_claim_requests',
    _entity_id := _claim_id,
    _before_state := NULL,
    _after_state := jsonb_build_object('vendor_id', _vendor_id, 'status', 'pending'),
    _reason := 'Ownership claim submitted for imported listing'
  );

  RETURN _claim_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_vendor_claim(uuid, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_vendor_claim(uuid, text, text, text, text) TO authenticated, service_role;

-- D. Admin Review Vendor RPC (verify, permission, approve, reject, suspend)
CREATE OR REPLACE FUNCTION public.admin_review_vendor(
  _vendor_id uuid,
  _action text,
  _reason text DEFAULT NULL,
  _permission_to_publish boolean DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _v public.vendors%ROWTYPE;
BEGIN
  IF _uid IS NULL OR NOT public.has_role('admin') THEN
    RAISE EXCEPTION 'Admin role required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO _v FROM public.vendors WHERE id = _vendor_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Vendor not found' USING ERRCODE = 'P0002';
  END IF;

  IF _action = 'verify' THEN
    UPDATE public.vendors
    SET verification_status = 'verified',
        verified_by = _uid,
        verified_at = now(),
        permission_to_publish = COALESCE(_permission_to_publish, permission_to_publish),
        admin_review_notes = COALESCE(_reason, admin_review_notes)
    WHERE id = _vendor_id;

  ELSIF _action = 'set_permission' THEN
    UPDATE public.vendors
    SET permission_to_publish = COALESCE(_permission_to_publish, false),
        publisher_consent_at = CASE WHEN COALESCE(_permission_to_publish, false) THEN now() ELSE NULL END,
        publisher_consent_by = CASE WHEN COALESCE(_permission_to_publish, false) THEN _uid ELSE NULL END,
        status = CASE WHEN NOT COALESCE(_permission_to_publish, false) AND status = 'approved' THEN 'suspended' ELSE status END
    WHERE id = _vendor_id;

  ELSIF _action = 'approve' THEN
    IF _v.verification_status <> 'verified' OR _v.permission_to_publish IS NOT TRUE THEN
      RAISE EXCEPTION 'Cannot approve vendor unless verification_status = verified AND permission_to_publish = true'
        USING ERRCODE = '23514';
    END IF;
    UPDATE public.vendors
    SET status = 'approved',
        admin_review_notes = COALESCE(_reason, admin_review_notes)
    WHERE id = _vendor_id;

  ELSIF _action = 'reject' THEN
    IF char_length(trim(COALESCE(_reason, ''))) < 3 THEN
      RAISE EXCEPTION 'A rejection reason is required' USING ERRCODE = '22023';
    END IF;
    UPDATE public.vendors
    SET status = 'rejected',
        admin_review_notes = trim(_reason)
    WHERE id = _vendor_id;

  ELSIF _action = 'suspend' THEN
    UPDATE public.vendors
    SET status = 'suspended',
        admin_review_notes = COALESCE(trim(_reason), admin_review_notes)
    WHERE id = _vendor_id;

  ELSE
    RAISE EXCEPTION 'Unknown admin vendor action: %', _action USING ERRCODE = '22023';
  END IF;

  PERFORM public.record_admin_audit_log(
    _actor_id := _uid,
    _action := 'vendor.' || _action,
    _entity_type := 'vendors',
    _entity_id := _vendor_id,
    _before_state := jsonb_build_object(
      'status', _v.status,
      'verification_status', _v.verification_status,
      'permission_to_publish', _v.permission_to_publish
    ),
    _after_state := (
      SELECT jsonb_build_object(
        'status', status,
        'verification_status', verification_status,
        'permission_to_publish', permission_to_publish
      )
      FROM public.vendors WHERE id = _vendor_id
    ),
    _reason := _reason
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_review_vendor(uuid, text, text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_vendor(uuid, text, text, boolean) TO authenticated, service_role;

-- E. Admin Review Claim Request RPC
CREATE OR REPLACE FUNCTION public.admin_review_claim_request(
  _claim_id uuid,
  _action text,
  _admin_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _c public.vendor_claim_requests%ROWTYPE;
BEGIN
  IF _uid IS NULL OR NOT public.has_role('admin') THEN
    RAISE EXCEPTION 'Admin role required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO _c FROM public.vendor_claim_requests WHERE id = _claim_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Claim request not found' USING ERRCODE = 'P0002';
  END IF;

  IF _c.status <> 'pending' THEN
    RAISE EXCEPTION 'Claim request has already been reviewed' USING ERRCODE = '22023';
  END IF;

  IF _action = 'approve' THEN
    UPDATE public.vendor_claim_requests
    SET status = 'approved', reviewed_by = _uid, reviewed_at = now(), admin_notes = _admin_notes
    WHERE id = _claim_id;

    -- Grant vendor role + owner membership together atomically
    INSERT INTO public.user_roles (user_id, role, granted_by)
    VALUES (_c.requester_user_id, 'vendor', _uid)
    ON CONFLICT (user_id, role) DO NOTHING;

    INSERT INTO public.vendor_members (vendor_id, user_id, member_role, status, invited_by)
    VALUES (_c.vendor_id, _c.requester_user_id, 'owner', 'active', _uid)
    ON CONFLICT (vendor_id, user_id) DO UPDATE
      SET member_role = 'owner', status = 'active';

    -- Move vendor out of unverified_import so owner can complete verification; still NOT auto-approved
    UPDATE public.vendors
    SET verification_status = 'pending_verification',
        admin_review_notes = COALESCE(_admin_notes, admin_review_notes)
    WHERE id = _c.vendor_id AND verification_status = 'unverified_import';

    -- Reject competing pending claims for the same listing
    UPDATE public.vendor_claim_requests
    SET status = 'rejected',
        reviewed_by = _uid,
        reviewed_at = now(),
        admin_notes = 'Another ownership claim was approved for this listing.'
    WHERE vendor_id = _c.vendor_id
      AND id <> _claim_id
      AND status = 'pending';

  ELSIF _action = 'reject' THEN
    UPDATE public.vendor_claim_requests
    SET status = 'rejected', reviewed_by = _uid, reviewed_at = now(), admin_notes = _admin_notes
    WHERE id = _claim_id;
  ELSE
    RAISE EXCEPTION 'Unknown claim action: %', _action USING ERRCODE = '22023';
  END IF;

  PERFORM public.record_admin_audit_log(
    _actor_id := _uid,
    _action := 'vendor_claim.' || _action,
    _entity_type := 'vendor_claim_requests',
    _entity_id := _claim_id,
    _before_state := jsonb_build_object('status', _c.status, 'vendor_id', _c.vendor_id),
    _after_state := jsonb_build_object('status', _action, 'vendor_id', _c.vendor_id, 'requester', _c.requester_user_id),
    _reason := _admin_notes
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_review_claim_request(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_claim_request(uuid, text, text) TO authenticated, service_role;

-- F. Admin Taxonomy Audit Triggers (categories & locations)
CREATE OR REPLACE FUNCTION public.audit_taxonomy_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND public.has_role('admin') THEN
    PERFORM public.record_admin_audit_log(
      _actor_id := auth.uid(),
      _action := TG_TABLE_NAME || '.' || lower(TG_OP),
      _entity_type := TG_TABLE_NAME,
      _entity_id := COALESCE(NEW.id, OLD.id),
      _before_state := CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
      _after_state := CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END,
      _reason := 'Admin taxonomy change'
    );
  END IF;
  RETURN COALESCE(NEW, OLD);
END;
$$;

REVOKE ALL ON FUNCTION public.audit_taxonomy_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_audit_categories ON public.categories;
CREATE TRIGGER trg_audit_categories
  AFTER INSERT OR UPDATE OR DELETE ON public.categories
  FOR EACH ROW EXECUTE FUNCTION public.audit_taxonomy_change();

DROP TRIGGER IF EXISTS trg_audit_locations ON public.locations;
CREATE TRIGGER trg_audit_locations
  AFTER INSERT OR UPDATE OR DELETE ON public.locations
  FOR EACH ROW EXECUTE FUNCTION public.audit_taxonomy_change();

-- G. Safe lookup for claimable imported listings (authenticated users only,
--    exposes ONLY name + id + city/locality text — NO source data, NO phones, NO ratings!)
CREATE OR REPLACE FUNCTION public.search_claimable_listings(_query text DEFAULT '')
RETURNS TABLE (
  id uuid,
  business_name text,
  raw_locality text,
  category_id uuid
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT v.id, v.business_name, v.raw_locality, v.category_id
  FROM public.vendors v
  WHERE v.verification_status = 'unverified_import'
    AND NOT EXISTS (
      SELECT 1 FROM public.vendor_members vm
      WHERE vm.vendor_id = v.id AND vm.member_role = 'owner' AND vm.status = 'active'
    )
    AND (
      trim(COALESCE(_query, '')) = ''
      OR v.business_name ILIKE '%' || trim(_query) || '%'
    )
  ORDER BY v.business_name ASC
  LIMIT 25;
$$;

REVOKE ALL ON FUNCTION public.search_claimable_listings(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.search_claimable_listings(text) TO authenticated, service_role;

-- 10. Storage Buckets & Policies ---------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('vendor-media', 'vendor-media', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('claim-proofs', 'claim-proofs', false, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- vendor-media: {vendor_id}/{filename} — owner/manager or admin write
DROP POLICY IF EXISTS "vendor_media_write_member_or_admin" ON storage.objects;
CREATE POLICY "vendor_media_write_member_or_admin"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'vendor-media'
    AND (
      public.has_role('admin')
      OR (
        (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND public.is_vendor_member(
          ((storage.foldername(name))[1])::uuid,
          ARRAY['owner','manager']::public.vendor_member_role[]
        )
      )
    )
  );

DROP POLICY IF EXISTS "vendor_media_delete_member_or_admin" ON storage.objects;
CREATE POLICY "vendor_media_delete_member_or_admin"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'vendor-media'
    AND (
      public.has_role('admin')
      OR (
        (storage.foldername(name))[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
        AND public.is_vendor_member(
          ((storage.foldername(name))[1])::uuid,
          ARRAY['owner','manager']::public.vendor_member_role[]
        )
      )
    )
  );

-- claim-proofs: PRIVATE — {user_id}/{filename} readable only by owner & admin
DROP POLICY IF EXISTS "claim_proofs_select_own_or_admin" ON storage.objects;
CREATE POLICY "claim_proofs_select_own_or_admin"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'claim-proofs'
    AND (
      public.has_role('admin')
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );

DROP POLICY IF EXISTS "claim_proofs_insert_own" ON storage.objects;
CREATE POLICY "claim_proofs_insert_own"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'claim-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
