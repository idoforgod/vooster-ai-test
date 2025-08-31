-- Allow Supabase auth trigger/service role to insert into public.profiles
-- Idempotent policy addition to prevent "Database error saving new user"

BEGIN;

-- Ensure an additional INSERT policy that permits service_role inserts
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_insert_service_role'
  ) THEN
    CREATE POLICY profiles_insert_service_role
      ON public.profiles FOR INSERT
      WITH CHECK ((auth.jwt() ->> 'role') = 'service_role');
  END IF;
END $$;

COMMIT;


