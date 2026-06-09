
-- 1) aura_memories: drop public read, add owner/admin SELECT
DROP POLICY IF EXISTS "Public can read memories" ON public.aura_memories;
CREATE POLICY "Owners read own memories"
  ON public.aura_memories
  FOR SELECT
  TO authenticated
  USING ((user_id = auth.uid()) OR has_role(auth.uid(), 'admin'::app_role));

-- 2) storage: drop public read, add owner-folder SELECT
DROP POLICY IF EXISTS "Public read aura-memories" ON storage.objects;
CREATE POLICY "Owners read own aura-memories files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'aura-memories'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 3) Lock down has_role: only usable inside policies/triggers (definer), not via API
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;
