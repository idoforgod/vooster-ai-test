-- Shifts table with RLS and role-aware policies
-- Idempotent migration

BEGIN;

-- Ensure pgcrypto for gen_random_uuid
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto'
  ) THEN
    CREATE EXTENSION IF NOT EXISTS pgcrypto;
  END IF;
END $$;

-- Reuse set_updated_at()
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

-- Create shifts table
CREATE TABLE IF NOT EXISTS public.shifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  store_id uuid,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Trigger for updated_at
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'shifts_set_updated_at'
  ) THEN
    CREATE TRIGGER shifts_set_updated_at
    BEFORE UPDATE ON public.shifts
    FOR EACH ROW
    EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_shifts_user_id ON public.shifts (user_id);
CREATE INDEX IF NOT EXISTS idx_shifts_start_time ON public.shifts (start_time);

-- Enable RLS
ALTER TABLE public.shifts ENABLE ROW LEVEL SECURITY;

-- Helper to check role
-- Policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='shifts' AND policyname='shifts_select_own_or_mgr_hq'
  ) THEN
    CREATE POLICY shifts_select_own_or_mgr_hq
      ON public.shifts FOR SELECT
      USING (
        user_id = auth.uid() OR (
          (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq')
        )
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='shifts' AND policyname='shifts_insert_self_or_mgr_hq'
  ) THEN
    CREATE POLICY shifts_insert_self_or_mgr_hq
      ON public.shifts FOR INSERT
      WITH CHECK (
        user_id = auth.uid() OR (
          (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq')
        )
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='shifts' AND policyname='shifts_update_self_or_mgr_hq'
  ) THEN
    CREATE POLICY shifts_update_self_or_mgr_hq
      ON public.shifts FOR UPDATE
      USING (
        user_id = auth.uid() OR (
          (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq')
        )
      )
      WITH CHECK (
        user_id = auth.uid() OR (
          (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq')
        )
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='shifts' AND policyname='shifts_delete_self_or_mgr_hq'
  ) THEN
    CREATE POLICY shifts_delete_self_or_mgr_hq
      ON public.shifts FOR DELETE
      USING (
        user_id = auth.uid() OR (
          (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq')
        )
      );
  END IF;
END $$;

COMMIT;



