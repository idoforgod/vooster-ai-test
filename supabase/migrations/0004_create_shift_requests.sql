-- Shift change requests with RLS and approval trigger to post system message
-- Idempotent migration

BEGIN;

-- ENUM for status
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'shift_request_status') THEN
    CREATE TYPE shift_request_status AS ENUM ('pending','approved','rejected');
  END IF;
END $$;

-- Table
CREATE TABLE IF NOT EXISTS public.shift_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  original_shift_id uuid NOT NULL REFERENCES public.shifts(id) ON DELETE CASCADE,
  requester_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  covering_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  status shift_request_status NOT NULL DEFAULT 'pending',
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- updated_at trigger
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'shift_requests_set_updated_at'
  ) THEN
    CREATE TRIGGER shift_requests_set_updated_at
    BEFORE UPDATE ON public.shift_requests
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

-- RLS
ALTER TABLE public.shift_requests ENABLE ROW LEVEL SECURITY;

-- Policies
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='shift_requests' AND policyname='shift_requests_select_own_or_mgr_hq'
  ) THEN
    CREATE POLICY shift_requests_select_own_or_mgr_hq
      ON public.shift_requests FOR SELECT
      USING (
        requester_id = auth.uid() OR (
          (SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq')
        )
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='shift_requests' AND policyname='shift_requests_insert_self'
  ) THEN
    CREATE POLICY shift_requests_insert_self
      ON public.shift_requests FOR INSERT
      WITH CHECK (requester_id = auth.uid());
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='shift_requests' AND policyname='shift_requests_update_mgr_hq'
  ) THEN
    CREATE POLICY shift_requests_update_mgr_hq
      ON public.shift_requests FOR UPDATE
      USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq'))
      WITH CHECK ((SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq'));
  END IF;
END $$;

-- Function to post system message on approval/rejection (if chat exists)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc WHERE proname = 'notify_shift_request_change'
  ) THEN
    CREATE FUNCTION public.notify_shift_request_change() RETURNS trigger
    LANGUAGE plpgsql AS $notify_shift_request_change$
    DECLARE
      ch uuid;
      msg text;
    BEGIN
      IF NEW.status = 'approved' THEN
        msg := 'Shift request approved';
      ELSIF NEW.status = 'rejected' THEN
        msg := 'Shift request rejected';
      ELSE
        RETURN NEW;
      END IF;

      -- try to find announcements channel by name
      SELECT id INTO ch FROM public.chat_channels WHERE name = 'announcements' LIMIT 1;
      IF ch IS NOT NULL THEN
        INSERT INTO public.chat_messages (channel_id, sender_id, content, is_system_message)
        VALUES (ch, NEW.requester_id, msg, true);
      END IF;
      RETURN NEW;
    END
    $notify_shift_request_change$;
  END IF;
END $$;

-- Ensure function includes shift update on approval
CREATE OR REPLACE FUNCTION public.notify_shift_request_change() RETURNS trigger
LANGUAGE plpgsql AS $notify_shift_request_change_body$
DECLARE
  ch uuid;
  msg text;
BEGIN
  IF NEW.status = 'approved' THEN
    msg := 'Shift request approved';
    -- Apply shift change if covering_user_id is provided
    IF NEW.covering_user_id IS NOT NULL THEN
      UPDATE public.shifts
      SET user_id = NEW.covering_user_id
      WHERE id = NEW.original_shift_id;
    END IF;
  ELSIF NEW.status = 'rejected' THEN
    msg := 'Shift request rejected';
  ELSE
    RETURN NEW;
  END IF;

  -- try to find announcements channel by name
  SELECT id INTO ch FROM public.chat_channels WHERE name = 'announcements' LIMIT 1;
  IF ch IS NOT NULL THEN
    INSERT INTO public.chat_messages (channel_id, sender_id, content, is_system_message)
    VALUES (ch, NEW.requester_id, msg, true);
  END IF;
  RETURN NEW;
END
$notify_shift_request_change_body$;

-- Trigger on status update
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'on_shift_request_status_change'
  ) THEN
    CREATE TRIGGER on_shift_request_status_change
    AFTER UPDATE OF status ON public.shift_requests
    FOR EACH ROW WHEN (OLD.status IS DISTINCT FROM NEW.status)
    EXECUTE FUNCTION public.notify_shift_request_change();
  END IF;
END $$;

COMMIT;


