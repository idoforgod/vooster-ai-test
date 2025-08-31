-- Harden policies and function permissions for finalize signup
-- Idempotent and follows Supabase Migration SQL Guideline

BEGIN;

-- Drop client insert policy on profiles to prevent direct writes (keep service-specific ones)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_insert_self'
  ) THEN
    DROP POLICY profiles_insert_self ON public.profiles;
  END IF;
END $$;

-- Ensure function execute permissions are restricted to service_role only
-- Note: role name in Supabase is "service_role"
REVOKE ALL ON FUNCTION public.fn_finalize_signup(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.fn_finalize_signup(uuid, text) TO service_role;

COMMIT;


