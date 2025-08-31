-- Profiles table, role enum, RLS policies, and triggers
-- Idempotent migration following project guidelines

BEGIN;

-- 1) Create role enum if not exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
    CREATE TYPE user_role AS ENUM ('manager', 'staff', 'hq');
  END IF;
END $$;

-- 2) Create set_updated_at() if not exists
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'set_updated_at'
  ) THEN
    CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql AS $set_updated_at$
    BEGIN
      NEW.updated_at = now();
      RETURN NEW;
    END
    $set_updated_at$;
  END IF;
END $$;

-- 3) Create profiles table if not exists
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  store_id uuid,
  role user_role NOT NULL DEFAULT 'staff',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 4) Add updated_at trigger (if missing)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'profiles_set_updated_at'
  ) THEN
    CREATE TRIGGER profiles_set_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- 5) Create insert-on-auth trigger function (if not exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'handle_new_user'
  ) THEN
    CREATE FUNCTION public.handle_new_user() RETURNS trigger
    LANGUAGE plpgsql AS $handle_new_user$
    BEGIN
      INSERT INTO public.profiles (id)
      VALUES (NEW.id)
      ON CONFLICT (id) DO NOTHING;
      RETURN NEW;
    END
    $handle_new_user$;
  END IF;
END $$;

-- 6) Attach trigger to auth.users (if missing)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'on_auth_user_created'
  ) THEN
    CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();
  END IF;
END $$;

-- 7) Indexes
CREATE INDEX IF NOT EXISTS idx_profiles_store_id ON public.profiles (store_id);

-- 8) Enable Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- 9) Policies (create only if not already present)
-- Select: user can read own profile; HQ can read all
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_select_own_or_hq'
  ) THEN
    CREATE POLICY profiles_select_own_or_hq
      ON public.profiles FOR SELECT
      USING (
        auth.uid() = id OR (
          (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'hq'
        )
      );
  END IF;
END $$;

-- Insert: user may create their own profile row
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_insert_self'
  ) THEN
    CREATE POLICY profiles_insert_self
      ON public.profiles FOR INSERT
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- Update: user may update own profile
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_update_self'
  ) THEN
    CREATE POLICY profiles_update_self
      ON public.profiles FOR UPDATE
      USING (auth.uid() = id)
      WITH CHECK (auth.uid() = id);
  END IF;
END $$;

-- Update: HQ may update all profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='profiles' AND policyname='profiles_update_hq'
  ) THEN
    CREATE POLICY profiles_update_hq
      ON public.profiles FOR UPDATE
      USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'hq')
      WITH CHECK ((SELECT role FROM public.profiles WHERE id = auth.uid()) = 'hq');
  END IF;
END $$;

COMMIT;


