CREATE SEQUENCE public.shop_order_number_seq START 1001;

CREATE TABLE public.shipping_options (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind text NOT NULL DEFAULT 'delivery' CHECK (kind IN ('delivery','pickup')),
  price_cents integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  eta text,
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.shipping_options TO anon, authenticated;
GRANT ALL ON public.shipping_options TO service_role;
ALTER TABLE public.shipping_options ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone reads active shipping" ON public.shipping_options FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(),'admin'));

CREATE TABLE public.shop_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  number text NOT NULL UNIQUE DEFAULT ('AB-' || nextval('public.shop_order_number_seq')::text),
  user_id uuid NOT NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_phone text NOT NULL,
  customer_cpf text NOT NULL,
  address jsonb,
  shipping_option_id uuid,
  shipping_name text NOT NULL,
  shipping_kind text NOT NULL,
  shipping_cents integer NOT NULL DEFAULT 0,
  subtotal_cents integer NOT NULL,
  discount_cents integer NOT NULL DEFAULT 0,
  total_cents integer NOT NULL,
  gift_message text,
  payment_method text NOT NULL CHECK (payment_method IN ('pix','card')),
  installments integer NOT NULL DEFAULT 1,
  payment_status text NOT NULL DEFAULT 'awaiting_payment' CHECK (payment_status IN ('awaiting_payment','paid','failed','refunded','canceled')),
  production_status text NOT NULL DEFAULT 'received' CHECK (production_status IN ('received','in_production','ready','shipped','delivered','canceled')),
  asaas_payment_id text UNIQUE,
  asaas_environment text,
  tracking_code text,
  admin_notes text,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX shop_orders_user_idx ON public.shop_orders(user_id, created_at DESC);
GRANT SELECT ON public.shop_orders TO authenticated;
GRANT ALL ON public.shop_orders TO service_role;
ALTER TABLE public.shop_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own shop orders" ON public.shop_orders FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE TRIGGER shop_orders_updated_at BEFORE UPDATE ON public.shop_orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.shop_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.shop_orders(id) ON DELETE CASCADE,
  product_id uuid,
  product_name text NOT NULL,
  product_slug text,
  unit_cents integer NOT NULL,
  quantity integer NOT NULL CHECK (quantity > 0),
  total_cents integer NOT NULL
);
CREATE INDEX shop_order_items_order_idx ON public.shop_order_items(order_id);
GRANT SELECT ON public.shop_order_items TO authenticated;
GRANT ALL ON public.shop_order_items TO service_role;
ALTER TABLE public.shop_order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Customers read own order items" ON public.shop_order_items FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.shop_orders o WHERE o.id = order_id AND (o.user_id = auth.uid() OR public.has_role(auth.uid(),'admin'))));

CREATE TABLE public.admin_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id text,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.admin_audit_log TO authenticated;
GRANT ALL ON public.admin_audit_log TO service_role;
ALTER TABLE public.admin_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read audit log" ON public.admin_audit_log FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

ALTER TABLE public.products ADD COLUMN IF NOT EXISTS cost_cents integer NOT NULL DEFAULT 0;