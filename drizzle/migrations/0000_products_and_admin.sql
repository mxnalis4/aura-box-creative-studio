CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_description text,
  description text,
  price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  promo_price_cents integer CHECK (promo_price_cents IS NULL OR promo_price_cents >= 0),
  category text,
  main_image text,
  gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  weight_grams integer NOT NULL DEFAULT 0,
  length_cm numeric NOT NULL DEFAULT 0,
  width_cm numeric NOT NULL DEFAULT 0,
  height_cm numeric NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'inactive' CHECK (status IN ('active','inactive','sold_out')),
  contents text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads visible products" ON public.products FOR SELECT TO anon, authenticated
  USING (status IN ('active','sold_out') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins insert products" ON public.products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update products" ON public.products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete products" ON public.products FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER products_updated_at BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

INSERT INTO public.products (slug, name, short_description, category, status, sort_order) VALUES
 ('spicy','Spicy Box','Intenso, romântico, sensorial','Spicy','inactive',1),
 ('peace','Peace Box','Calma e presença','Peace','inactive',2),
 ('gym','Gym Box','Energia e movimento','Gym','inactive',3),
 ('zen','Zen Box','Equilíbrio e silêncio','Zen','inactive',4);

-- Principal admin: grant on signup and backfill if account exists
CREATE OR REPLACE FUNCTION public.grant_principal_admin()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF lower(NEW.email) = 'monalisa.henkell@sempreceub.com' AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin')
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.grant_principal_admin() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_principal_admin AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.grant_principal_admin();
INSERT INTO public.user_roles(user_id, role)
  SELECT id, 'admin' FROM auth.users
  WHERE lower(email) = 'monalisa.henkell@sempreceub.com' AND email_confirmed_at IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = auth.users.id AND r.role='admin');

INSERT INTO storage.objects (bucket_id, name) SELECT NULL, NULL WHERE false;