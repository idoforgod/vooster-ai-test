-- Chat channels and messages with RLS
-- Idempotent migration

BEGIN;

-- Ensure pgcrypto for uuid generation
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_extension WHERE extname = 'pgcrypto'
  ) THEN
    CREATE EXTENSION IF NOT EXISTS pgcrypto;
  END IF;
END $$;

-- set_updated_at helper (redeclare if missing)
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

-- chat_channels
CREATE TABLE IF NOT EXISTS public.chat_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'chat_channels_set_updated_at'
  ) THEN
    CREATE TRIGGER chat_channels_set_updated_at
    BEFORE UPDATE ON public.chat_channels
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_chat_channels_store_id ON public.chat_channels (store_id);

-- chat_messages
CREATE TABLE IF NOT EXISTS public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  channel_id uuid NOT NULL REFERENCES public.chat_channels(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content text NOT NULL,
  is_system_message boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'chat_messages_set_updated_at'
  ) THEN
    CREATE TRIGGER chat_messages_set_updated_at
    BEFORE UPDATE ON public.chat_messages
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_chat_messages_channel_id ON public.chat_messages (channel_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_created_at ON public.chat_messages (created_at);

-- Enable RLS
ALTER TABLE public.chat_channels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- Policies: access by same store, or hq role

-- chat_channels select
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='chat_channels' AND policyname='chat_channels_select_by_store_or_hq'
  ) THEN
    CREATE POLICY chat_channels_select_by_store_or_hq
      ON public.chat_channels FOR SELECT
      USING (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'hq'
        OR (SELECT store_id FROM public.profiles WHERE id = auth.uid()) = store_id
      );
  END IF;
END $$;

-- chat_channels insert (manager/hq)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='chat_channels' AND policyname='chat_channels_insert_mgr_hq'
  ) THEN
    CREATE POLICY chat_channels_insert_mgr_hq
      ON public.chat_channels FOR INSERT
      WITH CHECK (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq')
      );
  END IF;
END $$;

-- chat_messages select: same store or hq via join
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='chat_messages' AND policyname='chat_messages_select_by_store_or_hq'
  ) THEN
    CREATE POLICY chat_messages_select_by_store_or_hq
      ON public.chat_messages FOR SELECT
      USING (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'hq'
        OR (SELECT store_id FROM public.profiles WHERE id = auth.uid()) = (
          SELECT store_id FROM public.chat_channels WHERE id = channel_id
        )
      );
  END IF;
END $$;

-- chat_messages insert: member of store or hq
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='chat_messages' AND policyname='chat_messages_insert_member'
  ) THEN
    CREATE POLICY chat_messages_insert_member
      ON public.chat_messages FOR INSERT
      WITH CHECK (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'hq'
        OR (SELECT store_id FROM public.profiles WHERE id = auth.uid()) = (
          SELECT store_id FROM public.chat_channels WHERE id = channel_id
        )
      );
  END IF;
END $$;

COMMIT;



