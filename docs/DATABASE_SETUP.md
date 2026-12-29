# Connecting a New Supabase Database

This project uses Supabase for appointment enquiry storage and authenticated `/admin` access. You can connect **your own new Supabase project** (free tier works) or continue using **Lovable Cloud**.

> **Note:** Do not commit secret keys (like `service_role` or `LOVABLE_API_KEY`) to `.env` or GitHub.

## 1. Create a new Supabase project
1. Sign in at [supabase.com](https://supabase.com) and create a new project.
2. Open **SQL Editor → New query**.
3. Copy the entire contents of [supabase-setup.sql](./supabase-setup.sql) and run it.

This creates:
- `public.appointment_requests` (with strict validation matching the frontend form and `Asia/Kolkata` date checks).
- `public.admin_users` + `public.is_admin()` helper so **only approved admin accounts** can read or delete enquiries.
- Row-Level Security (RLS) policies for public `INSERT` and admin-only `SELECT`/`DELETE`.

## 2. Create your admin login
1. In Supabase Dashboard, go to **Authentication → Users → Add user → Create new user**.
2. Enter your admin email and a strong password (and mark email auto-confirmed).
3. Copy the new user's **User UID** (`uuid`).
4. Run this in **SQL Editor**:
   ```sql
   INSERT INTO public.admin_users (user_id)
   VALUES ('PASTE-USER-UUID-HERE');
   ```
5. You can now sign in at `/admin` in the app.

## 3. Configure environment variables
Copy `.env.example` values into your `.env` file (or your hosting provider's environment settings):

```env
SUPABASE_PROJECT_ID="your-project-ref"
SUPABASE_URL="https://your-project-ref.supabase.co"
SUPABASE_PUBLISHABLE_KEY="your-publishable-or-anon-key"

VITE_SUPABASE_PROJECT_ID="your-project-ref"
VITE_SUPABASE_URL="https://your-project-ref.supabase.co"
VITE_SUPABASE_PUBLISHABLE_KEY="your-publishable-or-anon-key"
```

- Find these in Supabase Dashboard → **Project Settings → API**.
- Both `sb_publishable_...` keys and legacy `anon` JWT keys are supported automatically.
- Optional: set `LOVABLE_API_KEY` on the server (never as `VITE_*`) if using Lovable email notifications.

## 4. Using with Lovable Cloud
If you keep the project connected to Lovable Cloud instead of a separate Supabase project:
- Ask Lovable to apply the `admin_users` table, `is_admin()` function, `authenticated` insert grant, `SELECT`/`DELETE` admin policies, and `Asia/Kolkata` date check from `docs/supabase-setup.sql` (do not edit `drizzle/migrations/` manually).
- Enable owner email notifications in Lovable so `LOVABLE_API_KEY` is provided in the deployed environment.
