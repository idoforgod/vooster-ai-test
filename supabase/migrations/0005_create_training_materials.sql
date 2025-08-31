-- Training materials table and public bucket
-- Idempotent migration

BEGIN;

-- Bucket (public)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM storage.buckets WHERE name = 'training-materials') THEN
    INSERT INTO storage.buckets (id, name, public)
    VALUES ('training-materials', 'training-materials', true);
  END IF;
END $$;

-- Table
CREATE TABLE IF NOT EXISTS public.training_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_id uuid,
  title text NOT NULL,
  file_url text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'training_materials_set_updated_at'
  ) THEN
    CREATE TRIGGER training_materials_set_updated_at
    BEFORE UPDATE ON public.training_materials
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
  END IF;
END $$;

ALTER TABLE public.training_materials ENABLE ROW LEVEL SECURITY;

-- Policies: read by same store or hq, insert/update/delete by manager/hq
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='training_materials' AND policyname='training_materials_select_by_store_or_hq'
  ) THEN
    CREATE POLICY training_materials_select_by_store_or_hq
      ON public.training_materials FOR SELECT
      USING (
        (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'hq'
        OR (SELECT store_id FROM public.profiles WHERE id = auth.uid()) = store_id
      );
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='training_materials' AND policyname='training_materials_write_mgr_hq'
  ) THEN
    CREATE POLICY training_materials_write_mgr_hq
      ON public.training_materials FOR ALL
      USING ((SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq'))
      WITH CHECK ((SELECT role FROM public.profiles WHERE id = auth.uid()) IN ('manager','hq'));
  END IF;
END $$;

COMMIT;


