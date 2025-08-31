-- Create transactional finalize signup function for manager store creation
-- Idempotent: uses CREATE OR REPLACE

BEGIN;

-- Atomic finalize signup for managers: ensures profile exists, creates or reuses store, links profile
-- Idempotent via checks; SECURITY DEFINER to bypass RLS with controlled logic
CREATE OR REPLACE FUNCTION public.fn_finalize_signup(
  p_user_id uuid,
  p_store_name text DEFAULT NULL
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $fn_finalize_signup$
DECLARE
  v_store_id uuid;
  v_name text := nullif(trim(coalesce(p_store_name, '')), '');
  v_role user_role;
  v_existing_store uuid;
  v_auth_user uuid;
BEGIN
  -- Validate auth user exists and matches profile
  SELECT id INTO v_auth_user FROM auth.users WHERE id = p_user_id;
  IF v_auth_user IS NULL THEN
    RAISE EXCEPTION 'AUTH_USER_NOT_FOUND' USING ERRCODE = 'P0002';
  END IF;

  -- Ensure profile exists; if missing create skeletal row
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE id = p_user_id) THEN
    INSERT INTO public.profiles(id, role)
    VALUES (p_user_id, 'manager')
    ON CONFLICT (id) DO NOTHING;
  END IF;

  SELECT role, store_id INTO v_role, v_existing_store FROM public.profiles WHERE id = p_user_id;
  IF v_role IS NULL THEN
    RAISE EXCEPTION 'PROFILE_NOT_FOUND' USING ERRCODE = 'P0003';
  END IF;
  IF v_existing_store IS NOT NULL THEN
    RETURN v_existing_store; -- idempotent: already linked
  END IF;
  IF v_role <> 'manager' THEN
    RAISE EXCEPTION 'ROLE_NOT_ALLOWED' USING ERRCODE = 'P0004';
  END IF;

  -- Reuse existing owned store if present
  SELECT id INTO v_store_id FROM public.stores WHERE owner_id = p_user_id LIMIT 1;

  IF v_store_id IS NULL THEN
    -- Prevent duplicate creation under concurrency
    PERFORM pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));
    -- Recheck after lock
    SELECT id INTO v_store_id FROM public.stores WHERE owner_id = p_user_id LIMIT 1;
    IF v_store_id IS NULL THEN
      INSERT INTO public.stores(name, owner_id)
      VALUES (
        COALESCE(v_name, split_part((SELECT email FROM auth.users WHERE id = p_user_id), '@', 1) || ' store'),
        p_user_id
      )
      RETURNING id INTO v_store_id;
    END IF;
  END IF;

  UPDATE public.profiles SET store_id = v_store_id WHERE id = p_user_id;

  RETURN v_store_id;
EXCEPTION
  WHEN unique_violation THEN
    RAISE EXCEPTION 'DUPLICATE_KEY' USING ERRCODE = '23505';
  WHEN others THEN
    RAISE;
END;
$fn_finalize_signup$;

-- Ensure minimal privileges: revoke public execute; allow authenticated via RPC proxy (service role)
REVOKE ALL ON FUNCTION public.fn_finalize_signup(uuid, text) FROM PUBLIC;

COMMIT;


