
-- 1) aura_memories: add status + view_count
ALTER TABLE public.aura_memories
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS view_count integer NOT NULL DEFAULT 0;

ALTER TABLE public.aura_memories
  DROP CONSTRAINT IF EXISTS aura_memories_status_check;
ALTER TABLE public.aura_memories
  ADD CONSTRAINT aura_memories_status_check CHECK (status IN ('active','disabled'));

-- 2) memory_drafts table
CREATE TABLE IF NOT EXISTS public.memory_drafts (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id uuid NOT NULL,
  data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, order_id)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.memory_drafts TO authenticated;
GRANT ALL ON public.memory_drafts TO service_role;

ALTER TABLE public.memory_drafts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Owners manage own drafts" ON public.memory_drafts;
CREATE POLICY "Owners manage own drafts"
  ON public.memory_drafts FOR ALL
  TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (user_id = auth.uid());

CREATE TRIGGER memory_drafts_set_updated_at
  BEFORE UPDATE ON public.memory_drafts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3) increment_memory_view function (callable publicly)
CREATE OR REPLACE FUNCTION public.increment_memory_view(_slug text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.aura_memories
     SET view_count = view_count + 1
   WHERE slug = _slug AND status = 'active';
$$;

GRANT EXECUTE ON FUNCTION public.increment_memory_view(text) TO anon, authenticated;
