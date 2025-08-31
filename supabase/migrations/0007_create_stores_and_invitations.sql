-- Stores and Invitations schema with RLS and policies (idempotent)
-- Follows: Supabase Migration SQL Guideline

BEGIN;

-- Ensure invite_status enum exists
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'invite_status') THEN
    CREATE TYPE invite_status AS ENUM ('pending','used','expired');
  END IF;
END $$;

-- Ensure set_updated_at function exists (reused by other tables)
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

-- Create stores table
CREATE TABLE IF NOT EXISTS public.stores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Trigger for updated_at on stores
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'stores_set_updated_at'
  ) THEN
    CREATE TRIGGER stores_set_updated_at
    BEFORE UPDATE ON public.stores
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- Create invitations table
CREATE TABLE IF NOT EXISTS public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  store_id uuid NOT NULL REFERENCES public.stores(id) ON DELETE CASCADE,
  role user_role NOT NULL DEFAULT 'staff',
  token_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  status invite_status NOT NULL DEFAULT 'pending',
  created_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Trigger for updated_at on invitations
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'invitations_set_updated_at'
  ) THEN
    CREATE TRIGGER invitations_set_updated_at
    BEFORE UPDATE ON public.invitations
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_stores_owner ON public.stores(owner_id);
CREATE INDEX IF NOT EXISTS idx_invitations_store ON public.invitations(store_id);
CREATE INDEX IF NOT EXISTS idx_invitations_status ON public.invitations(status);
CREATE INDEX IF NOT EXISTS idx_invitations_email ON public.invitations(lower(email));

-- Enable RLS
ALTER TABLE public.stores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;

-- Stores policies: owner can read and update their store; insert by server function (admin bypass)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='stores' AND policyname='stores_owner_select'
  ) THEN
    CREATE POLICY stores_owner_select ON public.stores FOR SELECT
      USING (owner_id = auth.uid());
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='stores' AND policyname='stores_owner_update'
  ) THEN
    CREATE POLICY stores_owner_update ON public.stores FOR UPDATE
      USING (owner_id = auth.uid()) WITH CHECK (owner_id = auth.uid());
  END IF;
END $$;

-- Invitations policies: creator can select; insert allowed for authenticated (checked by with check)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='invitations' AND policyname='invitations_creator_select'
  ) THEN
    CREATE POLICY invitations_creator_select ON public.invitations FOR SELECT
      USING (created_by = auth.uid());
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='invitations' AND policyname='invitations_creator_insert'
  ) THEN
    CREATE POLICY invitations_creator_insert ON public.invitations FOR INSERT
      WITH CHECK (created_by = auth.uid());
  END IF;
END $$;

-- By default, block updates; server role bypasses
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='invitations' AND policyname='invitations_no_update_clients'
  ) THEN
    CREATE POLICY invitations_no_update_clients ON public.invitations FOR UPDATE
      USING (false);
  END IF;
END $$;

COMMIT;


