# Roadmap

- [x] Build the complete responsive Varad Diagnostic Center website in TanStack Start from the supplied brief (`src/routes/index.tsx` + `src/styles.css`).
- [x] Fix the appointment enquiry backend (IST date validation, whitespace-only email fix, error logging, safe `notifyOwner` result logging, and flexible `VITE_*` / server env lookup) and add standalone Supabase SQL setup (`docs/supabase-setup.sql`, `docs/DATABASE_SETUP.md`, `.env.example`).
- [x] Build the authenticated `/admin` page to view, search, filter, export CSV, and delete submitted appointment requests with RLS protection.
- [ ] Connect your new Supabase project (run `docs/supabase-setup.sql`, create an admin user in `public.admin_users`, update `.env`) or apply the updates in Lovable Cloud, and enable real email delivery if desired.
- [ ] Replace clearly marked contact, address, map, hours, and gallery placeholders when the center provides verified materials.
