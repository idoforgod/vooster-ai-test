-- Add phone to profiles; add phone index (idempotent)
-- Note: full_name already exists from 0001_create_profiles.sql

BEGIN;

-- Add phone column only (full_name already exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='profiles' AND column_name='phone'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN phone text;
  END IF;
END $$;

-- Index
CREATE INDEX IF NOT EXISTS idx_profiles_phone_lower ON public.profiles (lower(phone));

COMMIT;


