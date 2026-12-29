DROP POLICY "Visitors can submit appointment requests" ON public.appointment_requests;

CREATE POLICY "Visitors can submit appointment requests"
ON public.appointment_requests
FOR INSERT
TO anon
WITH CHECK (
  char_length(patient_name) BETWEEN 2 AND 100
  AND patient_name = btrim(patient_name)
  AND char_length(mobile_number) BETWEEN 8 AND 20
  AND mobile_number ~ '^[+]?[0-9[:space:]().-]{8,20}$'
  AND mobile_number !~ '^[[:space:]]|[[:space:]]$'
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
    OR preferred_date >= (now() AT TIME ZONE 'UTC')::date
  )
  AND (
    message IS NULL
    OR (
      char_length(message) <= 500
      AND message = btrim(message)
    )
  )
);