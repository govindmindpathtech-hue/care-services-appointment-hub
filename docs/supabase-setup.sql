-- Varad Diagnostic Center — Standalone Supabase Database Setup
-- Run this script in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query).
-- Note: For Lovable-managed Cloud databases, apply schema changes inside the Lovable editor instead.

-- 1. Main appointment enquiries table
CREATE TABLE IF NOT EXISTS public.appointment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text NOT NULL,
  mobile_number text NOT NULL,
  email_address text,
  requested_service text NOT NULL,
  preferred_date date,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS appointment_requests_created_at_idx
  ON public.appointment_requests (created_at DESC);

-- 2. Admin allowlist table so ONLY approved staff accounts can read/delete enquiries
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.admin_users FROM PUBLIC, anon;
GRANT SELECT ON TABLE public.admin_users TO authenticated;
GRANT ALL ON TABLE public.admin_users TO service_role;

DROP POLICY IF EXISTS "Users can check their own admin membership" ON public.admin_users;
CREATE POLICY "Users can check their own admin membership"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = user_id);

-- 3. Row-Level Security & grants on appointment_requests
ALTER TABLE public.appointment_requests ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.appointment_requests FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.appointment_requests TO service_role;
GRANT INSERT ON TABLE public.appointment_requests TO anon, authenticated;
GRANT SELECT, DELETE ON TABLE public.appointment_requests TO authenticated;

-- Public & signed-in visitors can submit validated enquiries (IST date check)
DROP POLICY IF EXISTS "Visitors can submit appointment requests" ON public.appointment_requests;
CREATE POLICY "Visitors can submit appointment requests"
  ON public.appointment_requests
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(patient_name) BETWEEN 2 AND 100
    AND patient_name = btrim(patient_name)
    AND char_length(mobile_number) BETWEEN 8 AND 20
    AND mobile_number ~ '^[+]?[0-9[:space:]().-]{8,20}$'
    AND mobile_number !~ '^[[:space:]]|[[:space:]]$'
    AND char_length(regexp_replace(mobile_number, '[^0-9]', '', 'g')) >= 8
    AND (
      email_address IS NULL
      OR (
        char_length(email_address) <= 254
        AND email_address = btrim(email_address)
        AND email_address ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
      )
    )
    AND requested_service = ANY (ARRAY[
      'General enquiry',
      'Sonography (USG)',
      'Fetal Echocardiography',
      'Color Doppler',
      'Digital X-Ray',
      'Digital Mammography',
      'CT Scan',
      'MRI',
      'ECG',
      '2D Echo',
      'EEG',
      'NCV',
      'Blood tests',
      'Home blood sample collection',
      'Men''s Health Plus',
      'Female''s Health Plus',
      'Senior Citizen Male''s Health Plus',
      'Senior Citizen Female''s Health Plus',
      'Cardiac Advanced Screening',
      'Diabetes Advanced Screening – Standard Package',
      'Diabetes Advanced Screening – Advanced Package',
      'Male Cancer Health Plus',
      'Female Cancer Health Plus'
    ]::text[])
    AND (
      preferred_date IS NULL
      OR preferred_date >= (now() AT TIME ZONE 'Asia/Kolkata')::date
    )
    AND (
      message IS NULL
      OR (
        char_length(message) <= 500
        AND message = btrim(message)
      )
    )
  );

-- Only approved admins can view and delete submitted appointment requests (no SECURITY DEFINER needed)
DROP POLICY IF EXISTS "Admins can view appointment requests" ON public.appointment_requests;
CREATE POLICY "Admins can view appointment requests"
  ON public.appointment_requests
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

DROP POLICY IF EXISTS "Admins can delete appointment requests" ON public.appointment_requests;
CREATE POLICY "Admins can delete appointment requests"
  ON public.appointment_requests
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.admin_users
      WHERE admin_users.user_id = (select auth.uid())
    )
  );

-- After creating your admin user in Authentication -> Users, grant access by running:
-- INSERT INTO public.admin_users (user_id) VALUES ('YOUR-USER-UUID-HERE');
