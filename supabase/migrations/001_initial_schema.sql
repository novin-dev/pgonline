-- ============================================================================
-- PGONLINE Initial Database Schema, RLS Policies, Triggers & RPC Functions
-- Target: PostgreSQL / Supabase
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. Admin Users Allowlist & Authorization Helper
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT 'Administrator',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
CREATE POLICY "Admins can view admin_users"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR public.is_admin());

-- ----------------------------------------------------------------------------
-- 2. Shared Timestamp Trigger Helper
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 3. Site Settings (Editable Business Details & WhatsApp Contact)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default' CHECK (id = 'default'),
  brand_name TEXT NOT NULL DEFAULT 'PGONLINE',
  tagline TEXT NOT NULL DEFAULT 'Find your space. Start your journey.',
  whatsapp_number TEXT NOT NULL DEFAULT '919954800211',
  contact_email TEXT NOT NULL DEFAULT 'hello@pgonline.in',
  support_phone TEXT NOT NULL DEFAULT '+91 90000 00000',
  business_legal_name TEXT NOT NULL DEFAULT 'PGONLINE Student Accommodation Services',
  business_address TEXT NOT NULL DEFAULT 'Azara, Near GCU & ADBU Campus Corridor, Guwahati, Assam 781017',
  office_hours TEXT NOT NULL DEFAULT 'Monday to Saturday, 9:00 AM – 7:00 PM IST',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.site_settings (id)
VALUES ('default')
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can read site_settings" ON public.site_settings;
CREATE POLICY "Public can read site_settings"
  ON public.site_settings
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

DROP POLICY IF EXISTS "Admins can manage site_settings" ON public.site_settings;
CREATE POLICY "Admins can manage site_settings"
  ON public.site_settings
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 4. Properties (Strictly Two Public Categories: 'boys' and 'girls')
--    NOTE: No public rent or owner contact columns exist on this table.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('boys', 'girls')),
  description TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL,
  locality TEXT NOT NULL DEFAULT 'Azara, Guwahati',
  nearby_university TEXT NOT NULL,
  distance_from_university TEXT,
  secondary_university TEXT,
  distance_from_secondary TEXT,
  google_maps_url TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  amenities TEXT[] NOT NULL DEFAULT '{}',
  rules TEXT[] NOT NULL DEFAULT '{}',
  facilities_notes TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  availability_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_properties_published_category
  ON public.properties (is_published, category, is_featured);
CREATE INDEX IF NOT EXISTS idx_properties_slug
  ON public.properties (slug);

ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_properties_updated_at ON public.properties;
CREATE TRIGGER trg_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Public can read published properties" ON public.properties;
CREATE POLICY "Public can read published properties"
  ON public.properties
  FOR SELECT
  TO anon, authenticated
  USING (is_published = TRUE OR public.is_admin());

DROP POLICY IF EXISTS "Admins can insert properties" ON public.properties;
CREATE POLICY "Admins can insert properties"
  ON public.properties
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can update properties" ON public.properties;
CREATE POLICY "Admins can update properties"
  ON public.properties
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Admins can delete properties" ON public.properties;
CREATE POLICY "Admins can delete properties"
  ON public.properties
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ----------------------------------------------------------------------------
-- 5. Property Room Types & Live Seat Availability (NULL = To be confirmed)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.property_room_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  room_type TEXT NOT NULL,
  available_seats INTEGER CHECK (available_seats IS NULL OR available_seats >= 0),
  total_capacity INTEGER CHECK (total_capacity IS NULL OR total_capacity >= 0),
  description TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_room_types_property_id
  ON public.property_room_types (property_id, sort_order);

ALTER TABLE public.property_room_types ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_room_types_updated_at ON public.property_room_types;
CREATE TRIGGER trg_room_types_updated_at
  BEFORE UPDATE ON public.property_room_types
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.touch_property_availability()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  target_property_id UUID;
BEGIN
  target_property_id := COALESCE(NEW.property_id, OLD.property_id);
  UPDATE public.properties
  SET availability_updated_at = NOW(),
      updated_at = NOW()
  WHERE id = target_property_id;
  RETURN COALESCE(NEW, OLD);
END;
$$;

DROP TRIGGER IF EXISTS trg_touch_property_availability ON public.property_room_types;
CREATE TRIGGER trg_touch_property_availability
  AFTER INSERT OR UPDATE OR DELETE ON public.property_room_types
  FOR EACH ROW
  EXECUTE FUNCTION public.touch_property_availability();

DROP POLICY IF EXISTS "Public can read room types of published properties" ON public.property_room_types;
CREATE POLICY "Public can read room types of published properties"
  ON public.property_room_types
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_room_types.property_id
        AND p.is_published = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins can manage property_room_types" ON public.property_room_types;
CREATE POLICY "Admins can manage property_room_types"
  ON public.property_room_types
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 6. Property Images (Linked to Supabase Storage)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.property_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  storage_path TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  alt_text TEXT NOT NULL DEFAULT '',
  is_cover BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_property_images_property_id
  ON public.property_images (property_id, sort_order);

ALTER TABLE public.property_images ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read images of published properties" ON public.property_images;
CREATE POLICY "Public can read images of published properties"
  ON public.property_images
  FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.properties p
      WHERE p.id = property_images.property_id
        AND p.is_published = TRUE
    )
  );

DROP POLICY IF EXISTS "Admins can manage property_images" ON public.property_images;
CREATE POLICY "Admins can manage property_images"
  ON public.property_images
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 7. Property Owner Details & Business Plans (Strictly Admin-Only)
--    Plan A: ₹3,499/year one-time listing fee, 0% admission commission (12 mo)
--    Plan B: Free onboarding, ₹1,000 one-time per confirmed student admission
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.property_owner_details (
  property_id UUID PRIMARY KEY REFERENCES public.properties(id) ON DELETE CASCADE,
  owner_name TEXT NOT NULL DEFAULT '',
  owner_phone TEXT NOT NULL DEFAULT '',
  owner_email TEXT NOT NULL DEFAULT '',
  plan_type TEXT NOT NULL DEFAULT 'unassigned'
    CHECK (plan_type IN ('unassigned', 'plan_a_annual', 'plan_b_admission')),
  plan_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (plan_status IN ('pending', 'active', 'expired', 'paused')),
  plan_start_date DATE,
  plan_end_date DATE,
  annual_fee_inr INTEGER NOT NULL DEFAULT 3499,
  admission_fee_inr INTEGER NOT NULL DEFAULT 1000,
  annual_fee_paid BOOLEAN NOT NULL DEFAULT FALSE,
  internal_notes TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.property_owner_details ENABLE ROW LEVEL SECURITY;

DROP TRIGGER IF EXISTS trg_owner_details_updated_at ON public.property_owner_details;
CREATE TRIGGER trg_owner_details_updated_at
  BEFORE UPDATE ON public.property_owner_details
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Only admins can access property_owner_details" ON public.property_owner_details;
CREATE POLICY "Only admins can access property_owner_details"
  ON public.property_owner_details
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 8. Student Enquiries & Unique Enquiry Code Generator
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.enquiry_code_seq START 1001;

CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_code TEXT NOT NULL UNIQUE,
  property_id UUID REFERENCES public.properties(id) ON DELETE SET NULL,
  property_name_snapshot TEXT NOT NULL,
  student_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  university TEXT NOT NULL,
  preferred_room_type TEXT NOT NULL DEFAULT 'Any Sharing',
  message TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'contacted', 'visit_scheduled', 'admission_confirmed', 'closed')),
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created
  ON public.enquiries (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_property_id
  ON public.enquiries (property_id);

ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.assign_enquiry_code()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.enquiry_code IS NULL OR btrim(NEW.enquiry_code) = '' THEN
    NEW.enquiry_code := 'PG9-' || TO_CHAR(NOW(), 'YYMM') || '-' || LPAD(nextval('public.enquiry_code_seq')::TEXT, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_assign_enquiry_code ON public.enquiries;
CREATE TRIGGER trg_assign_enquiry_code
  BEFORE INSERT ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_enquiry_code();

DROP TRIGGER IF EXISTS trg_enquiries_updated_at ON public.enquiries;
CREATE TRIGGER trg_enquiries_updated_at
  BEFORE UPDATE ON public.enquiries
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

DROP POLICY IF EXISTS "Only admins can manage enquiries directly" ON public.enquiries;
CREATE POLICY "Only admins can manage enquiries directly"
  ON public.enquiries
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- Public submission RPC (SECURITY DEFINER): allows students to submit enquiries
-- and receive their generated enquiry_code WITHOUT granting SELECT on enquiries table.
CREATE OR REPLACE FUNCTION public.submit_student_enquiry(
  p_student_name TEXT,
  p_phone TEXT,
  p_email TEXT DEFAULT '',
  p_university TEXT DEFAULT '',
  p_preferred_room_type TEXT DEFAULT 'Any Sharing',
  p_property_id UUID DEFAULT NULL,
  p_property_name_snapshot TEXT DEFAULT 'General / Help Me Choose',
  p_message TEXT DEFAULT ''
)
RETURNS TABLE (
  enquiry_id UUID,
  enquiry_code TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT := btrim(COALESCE(p_student_name, ''));
  v_phone TEXT := btrim(COALESCE(p_phone, ''));
  v_univ TEXT := btrim(COALESCE(p_university, ''));
  v_prop_name TEXT := btrim(COALESCE(p_property_name_snapshot, 'General / Help Me Choose'));
  v_prop_id UUID := p_property_id;
  v_inserted_id UUID;
  v_inserted_code TEXT;
  v_created_at TIMESTAMPTZ;
BEGIN
  IF char_length(v_name) < 2 OR char_length(v_name) > 120 THEN
    RAISE EXCEPTION 'Student name must be between 2 and 120 characters';
  END IF;

  IF char_length(v_phone) < 7 OR char_length(v_phone) > 25 THEN
    RAISE EXCEPTION 'Please enter a valid phone number';
  END IF;

  IF char_length(v_univ) < 2 OR char_length(v_univ) > 160 THEN
    RAISE EXCEPTION 'University name is required';
  END IF;

  IF v_prop_id IS NOT NULL THEN
    SELECT p.name INTO v_prop_name
    FROM public.properties p
    WHERE p.id = v_prop_id AND p.is_published = TRUE;

    IF v_prop_name IS NULL THEN
      RAISE EXCEPTION 'Selected property is not currently available';
    END IF;
  END IF;

  INSERT INTO public.enquiries (
    enquiry_code,
    property_id,
    property_name_snapshot,
    student_name,
    phone,
    email,
    university,
    preferred_room_type,
    message,
    status
  )
  VALUES (
    '',
    v_prop_id,
    COALESCE(NULLIF(v_prop_name, ''), 'General / Help Me Choose'),
    v_name,
    v_phone,
    btrim(COALESCE(p_email, '')),
    v_univ,
    COALESCE(NULLIF(btrim(COALESCE(p_preferred_room_type, '')), ''), 'Any Sharing'),
    btrim(COALESCE(p_message, '')),
    'new'
  )
  RETURNING id, public.enquiries.enquiry_code, public.enquiries.created_at
  INTO v_inserted_id, v_inserted_code, v_created_at;

  RETURN QUERY SELECT v_inserted_id, v_inserted_code, v_created_at;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_student_enquiry(TEXT, TEXT, TEXT, TEXT, TEXT, UUID, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_student_enquiry(TEXT, TEXT, TEXT, TEXT, TEXT, UUID, TEXT, TEXT) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 9. Admission Records (Admin-Only Tracking for Plan A & Plan B)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.admission_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id UUID UNIQUE REFERENCES public.enquiries(id) ON DELETE SET NULL,
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  student_phone TEXT NOT NULL,
  room_type TEXT NOT NULL,
  owner_plan_at_admission TEXT NOT NULL DEFAULT 'unassigned'
    CHECK (owner_plan_at_admission IN ('unassigned', 'plan_a_annual', 'plan_b_admission')),
  commission_applicable_inr INTEGER NOT NULL DEFAULT 0,
  commission_status TEXT NOT NULL DEFAULT 'not_applicable'
    CHECK (commission_status IN ('not_applicable', 'pending', 'paid', 'waived')),
  confirmed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admission_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only admins can access admission_records" ON public.admission_records;
CREATE POLICY "Only admins can access admission_records"
  ON public.admission_records
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. Contact Messages (/contact page submissions)
-- ----------------------------------------------------------------------------
CREATE SEQUENCE IF NOT EXISTS public.contact_code_seq START 1001;

CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  topic TEXT NOT NULL DEFAULT 'general'
    CHECK (topic IN ('student_help', 'owner_listing', 'general')),
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewed', 'resolved')),
  admin_notes TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Only admins can manage contact_messages" ON public.contact_messages;
CREATE POLICY "Only admins can manage contact_messages"
  ON public.contact_messages
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE OR REPLACE FUNCTION public.submit_contact_message(
  p_name TEXT,
  p_phone TEXT,
  p_email TEXT DEFAULT '',
  p_topic TEXT DEFAULT 'general',
  p_message TEXT DEFAULT ''
)
RETURNS TABLE (
  message_id UUID,
  reference_code TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_name TEXT := btrim(COALESCE(p_name, ''));
  v_phone TEXT := btrim(COALESCE(p_phone, ''));
  v_topic TEXT := btrim(COALESCE(p_topic, 'general'));
  v_msg TEXT := btrim(COALESCE(p_message, ''));
  v_ref TEXT;
  v_id UUID;
  v_created TIMESTAMPTZ;
BEGIN
  IF char_length(v_name) < 2 OR char_length(v_name) > 120 THEN
    RAISE EXCEPTION 'Name must be between 2 and 120 characters';
  END IF;
  IF char_length(v_phone) < 7 OR char_length(v_phone) > 25 THEN
    RAISE EXCEPTION 'Please enter a valid phone number';
  END IF;
  IF v_topic NOT IN ('student_help', 'owner_listing', 'general') THEN
    v_topic := 'general';
  END IF;
  IF char_length(v_msg) < 5 OR char_length(v_msg) > 2000 THEN
    RAISE EXCEPTION 'Message must be between 5 and 2000 characters';
  END IF;

  v_ref := 'MSG-' || TO_CHAR(NOW(), 'YYMM') || '-' || LPAD(nextval('public.contact_code_seq')::TEXT, 4, '0');

  INSERT INTO public.contact_messages (reference_code, name, phone, email, topic, message)
  VALUES (v_ref, v_name, v_phone, btrim(COALESCE(p_email, '')), v_topic, v_msg)
  RETURNING id, public.contact_messages.reference_code, public.contact_messages.created_at
  INTO v_id, v_ref, v_created;

  RETURN QUERY SELECT v_id, v_ref, v_created;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- 11. Supabase Storage Bucket & Policies for Property Images
-- ----------------------------------------------------------------------------
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'property-images',
  'property-images',
  TRUE,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Public can view property images" ON storage.objects;
CREATE POLICY "Public can view property images"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'property-images');

DROP POLICY IF EXISTS "Admins can upload property images" ON storage.objects;
CREATE POLICY "Admins can upload property images"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'property-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can update property images" ON storage.objects;
CREATE POLICY "Admins can update property images"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'property-images' AND public.is_admin())
  WITH CHECK (bucket_id = 'property-images' AND public.is_admin());

DROP POLICY IF EXISTS "Admins can delete property images" ON storage.objects;
CREATE POLICY "Admins can delete property images"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'property-images' AND public.is_admin());
