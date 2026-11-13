DROP POLICY IF EXISTS "Public reads visible products" ON public.products;
CREATE POLICY "Anyone reads visible products" ON public.products FOR SELECT TO anon, authenticated USING (status IN ('active','sold_out'));
CREATE POLICY "Admins read all products" ON public.products FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));