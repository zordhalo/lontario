-- ============================================================
-- Migration: new signups are always 'candidate'
-- ============================================================
--
-- 20260203000300_update_user_roles.sql defined handle_new_user() to read the role
-- from auth.users.raw_user_meta_data->>'role'. That field is set by the
-- client at sign-up (supabase.auth.signUp options.data), so anyone could
-- register straight into 'recruiter' or 'admin'.
--
-- This redefines the trigger function to ignore metadata for the role.
-- To make someone a recruiter, promote them manually with the service role
-- or in the SQL editor:
--
--   UPDATE public.profiles SET role = 'recruiter' WHERE email = 'you@example.com';
--
-- Existing profiles are not touched. If you applied the earlier migration to
-- a database that already has users, review profiles.role for rows you did
-- not expect to be recruiter or admin.
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    role,
    created_at,
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    'candidate'::user_role,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

-- Review after applying on a database that already has users. Accounts created
-- before this migration may have self-selected an elevated role at signup:
-- select email, role from profiles where role in ('recruiter','admin');
-- Demote any you do not recognize. See docs/SECURITY.md.
