-- ============================================================================
-- MOMENT — Launch Migration: Enquiries & Visit Requests (Consent + Strict RLS)
-- ============================================================================
-- Rules enforced at DB level:
--   - Login required (no anon access).
--   - Explicit contact_consent_given = true required (CHECK constraint).
--   - Targets ONLY approved + verified + permission_to_publish = true vendors.
--   - Only the owning customer, active members of that vendor, and admin
--     can read an enquiry or visit request.
--   - Inserts and status updates go through SECURITY DEFINER RPCs with fixed
--     search_path so clients cannot spoof status or target other vendors.
-- ============================================================================

-- 1. Enums -------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE public.enquiry_status AS ENUM ('new', 'replied', 'closed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.visit_type AS ENUM ('site_visit', 'consultation');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
  CREATE TYPE public.visit_status AS ENUM ('requested', 'confirmed', 'completed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

-- 2. Tables ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  contact_name text NOT NULL CHECK (char_length(trim(contact_name)) >= 2),
  contact_email text NOT NULL CHECK (char_length(trim(contact_email)) >= 5),
  contact_phone text NOT NULL CHECK (char_length(trim(contact_phone)) >= 7),
  contact_consent_given boolean NOT NULL CHECK (contact_consent_given = true),
  contact_consent_at timestamptz NOT NULL DEFAULT now(),
  contact_consent_version text NOT NULL DEFAULT 'v1-draft',
  event_type text,
  event_date date,
  guest_count integer CHECK (guest_count IS NULL OR guest_count > 0),
  budget_max numeric(12,2) CHECK (budget_max IS NULL OR budget_max > 0),
  message text NOT NULL CHECK (char_length(trim(message)) >= 10),
  status public.enquiry_status NOT NULL DEFAULT 'new',
  vendor_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_customer_id ON public.enquiries(customer_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_vendor_id ON public.enquiries(vendor_id);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON public.enquiries(status);

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.booking_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vendor_id uuid NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  contact_name text NOT NULL CHECK (char_length(trim(contact_name)) >= 2),
  contact_email text NOT NULL CHECK (char_length(trim(contact_email)) >= 5),
  contact_phone text NOT NULL CHECK (char_length(trim(contact_phone)) >= 7),
  contact_consent_given boolean NOT NULL CHECK (contact_consent_given = true),
  contact_consent_at timestamptz NOT NULL DEFAULT now(),
  contact_consent_version text NOT NULL DEFAULT 'v1-draft',
  visit_type public.visit_type NOT NULL DEFAULT 'site_visit',
  scheduled_at timestamptz NOT NULL,
  notes text,
  status public.visit_status NOT NULL DEFAULT 'requested',
  vendor_notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_booking_visits_customer_id ON public.booking_visits(customer_id);
CREATE INDEX IF NOT EXISTS idx_booking_visits_vendor_id ON public.booking_visits(vendor_id);
CREATE INDEX IF NOT EXISTS idx_booking_visits_status ON public.booking_visits(status);

DROP TRIGGER IF EXISTS trg_booking_visits_updated_at ON public.booking_visits;
CREATE TRIGGER trg_booking_visits_updated_at
  BEFORE UPDATE ON public.booking_visits
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. RLS & Column Privileges (deny-all writes from client; RPC-only writes) --
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_visits ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.enquiries, public.booking_visits FROM anon, authenticated;
GRANT SELECT ON public.enquiries, public.booking_visits TO authenticated;

DROP POLICY IF EXISTS "enquiries_select_scoped" ON public.enquiries;
CREATE POLICY "enquiries_select_scoped"
  ON public.enquiries FOR SELECT
  TO authenticated
  USING (
    customer_id = auth.uid()
    OR public.is_vendor_member(vendor_id)
    OR public.has_role('admin')
  );

DROP POLICY IF EXISTS "booking_visits_select_scoped" ON public.booking_visits;
CREATE POLICY "booking_visits_select_scoped"
  ON public.booking_visits FOR SELECT
  TO authenticated
  USING (
    customer_id = auth.uid()
    OR public.is_vendor_member(vendor_id)
    OR public.has_role('admin')
  );

-- 4. Server-Side RPCs --------------------------------------------------------
CREATE OR REPLACE FUNCTION public.submit_enquiry(
  _vendor_id uuid,
  _contact_name text,
  _contact_email text,
  _contact_phone text,
  _contact_consent_given boolean,
  _message text,
  _event_type text DEFAULT NULL,
  _event_date date DEFAULT NULL,
  _guest_count integer DEFAULT NULL,
  _budget_max numeric DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _is_public boolean;
  _id uuid;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF _contact_consent_given IS NOT TRUE THEN
    RAISE EXCEPTION 'Consent to share contact details is required' USING ERRCODE = '22023';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = _vendor_id
      AND v.status = 'approved'
      AND v.verification_status = 'verified'
      AND v.permission_to_publish = true
  ) INTO _is_public;

  IF NOT _is_public THEN
    RAISE EXCEPTION 'Enquiries can only be sent to verified, published vendors' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.enquiries (
    customer_id, vendor_id, contact_name, contact_email, contact_phone,
    contact_consent_given, contact_consent_at, contact_consent_version,
    event_type, event_date, guest_count, budget_max, message, status
  )
  VALUES (
    _uid, _vendor_id, trim(_contact_name), trim(_contact_email), trim(_contact_phone),
    true, now(), 'v1-draft',
    NULLIF(trim(COALESCE(_event_type, '')), ''),
    _event_date, _guest_count, _budget_max, trim(_message), 'new'
  )
  RETURNING id INTO _id;

  RETURN _id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_enquiry(uuid, text, text, text, boolean, text, text, date, integer, numeric)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_enquiry(uuid, text, text, text, boolean, text, text, date, integer, numeric)
  TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.submit_visit_request(
  _vendor_id uuid,
  _contact_name text,
  _contact_email text,
  _contact_phone text,
  _contact_consent_given boolean,
  _scheduled_at timestamptz,
  _visit_type public.visit_type DEFAULT 'site_visit',
  _notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _is_public boolean;
  _id uuid;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  IF _contact_consent_given IS NOT TRUE THEN
    RAISE EXCEPTION 'Consent to share contact details is required' USING ERRCODE = '22023';
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.vendors v
    WHERE v.id = _vendor_id
      AND v.status = 'approved'
      AND v.verification_status = 'verified'
      AND v.permission_to_publish = true
  ) INTO _is_public;

  IF NOT _is_public THEN
    RAISE EXCEPTION 'Visit requests can only be sent to verified, published vendors' USING ERRCODE = '22023';
  END IF;

  INSERT INTO public.booking_visits (
    customer_id, vendor_id, contact_name, contact_email, contact_phone,
    contact_consent_given, contact_consent_at, contact_consent_version,
    visit_type, scheduled_at, notes, status
  )
  VALUES (
    _uid, _vendor_id, trim(_contact_name), trim(_contact_email), trim(_contact_phone),
    true, now(), 'v1-draft',
    _visit_type, _scheduled_at, NULLIF(trim(COALESCE(_notes, '')), ''), 'requested'
  )
  RETURNING id INTO _id;

  RETURN _id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_visit_request(uuid, text, text, text, boolean, timestamptz, public.visit_type, text)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_visit_request(uuid, text, text, text, boolean, timestamptz, public.visit_type, text)
  TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.update_enquiry_status(
  _enquiry_id uuid,
  _status public.enquiry_status,
  _vendor_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _e public.enquiries%ROWTYPE;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO _e FROM public.enquiries WHERE id = _enquiry_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enquiry not found' USING ERRCODE = 'P0002';
  END IF;

  IF NOT (public.is_vendor_member(_e.vendor_id) OR public.has_role('admin')) THEN
    RAISE EXCEPTION 'Only the vendor team or an admin can update enquiry status' USING ERRCODE = '42501';
  END IF;

  UPDATE public.enquiries
  SET status = _status,
      vendor_notes = COALESCE(NULLIF(trim(COALESCE(_vendor_notes, '')), ''), vendor_notes)
  WHERE id = _enquiry_id;

  IF public.has_role('admin') THEN
    PERFORM public.record_admin_audit_log(
      _actor_id := _uid,
      _action := 'enquiry.status_updated',
      _entity_type := 'enquiries',
      _entity_id := _enquiry_id,
      _before_state := jsonb_build_object('status', _e.status),
      _after_state := jsonb_build_object('status', _status),
      _reason := NULLIF(trim(COALESCE(_vendor_notes, '')), '')
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_enquiry_status(uuid, public.enquiry_status, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_enquiry_status(uuid, public.enquiry_status, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.update_visit_status(
  _visit_id uuid,
  _status public.visit_status,
  _vendor_notes text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  _uid uuid := auth.uid();
  _v public.booking_visits%ROWTYPE;
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO _v FROM public.booking_visits WHERE id = _visit_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Visit request not found' USING ERRCODE = 'P0002';
  END IF;

  IF NOT (public.is_vendor_member(_v.vendor_id) OR public.has_role('admin')) THEN
    RAISE EXCEPTION 'Only the vendor team or an admin can update visit status' USING ERRCODE = '42501';
  END IF;

  UPDATE public.booking_visits
  SET status = _status,
      vendor_notes = COALESCE(NULLIF(trim(COALESCE(_vendor_notes, '')), ''), vendor_notes)
  WHERE id = _visit_id;

  IF public.has_role('admin') THEN
    PERFORM public.record_admin_audit_log(
      _actor_id := _uid,
      _action := 'visit.status_updated',
      _entity_type := 'booking_visits',
      _entity_id := _visit_id,
      _before_state := jsonb_build_object('status', _v.status),
      _after_state := jsonb_build_object('status', _status),
      _reason := NULLIF(trim(COALESCE(_vendor_notes, '')), '')
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.update_visit_status(uuid, public.visit_status, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_visit_status(uuid, public.visit_status, text) TO authenticated, service_role;
