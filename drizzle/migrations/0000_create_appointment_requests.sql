CREATE TABLE public.appointment_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_name text NOT NULL,
  mobile_number text NOT NULL,
  email_address text,
  requested_service text NOT NULL,
  preferred_date date,
  message text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX appointment_requests_created_at_idx ON public.appointment_requests (created_at DESC);

REVOKE ALL ON TABLE public.appointment_requests FROM PUBLIC, anon, authenticated;
GRANT ALL ON TABLE public.appointment_requests TO service_role;
ALTER TABLE public.appointment_requests ENABLE ROW LEVEL SECURITY;