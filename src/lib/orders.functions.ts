import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { priceOrder } from "./order-pricing";

type Ctx = { supabase: { rpc: (fn: "has_role", a: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> }; userId: string };
async function admin(ctx: Ctx) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "admin" });
  if (!data) throw new Error("Acesso negado.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const listShippingOptions = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("shipping_options").select("id, name, kind, price_cents, eta, active, sort_order").eq("active", true).order("sort_order");
    return data ?? [];
  });

const addr = z.object({ cep: z.string().regex(/^\d{8}$/), street: z.string().min(1).max(200), number: z.string().min(1).max(20), complement: z.string().max(100), district: z.string().min(1).max(100), city: z.string().min(1).max(100), state: z.string().length(2) });
const placeInput = z.object({
  items: z.array(z.object({ productId: z.string().uuid(), quantity: z.number().int() })).min(1).max(20),
  customer: z.object({ name: z.string().trim().min(3).max(120), email: z.string().email().max(200), phone: z.string().regex(/^\d{10,11}$/), cpf: z.string().regex(/^\d{11}$/) }),
  address: addr.nullable(),
  shippingOptionId: z.string().uuid(),
  paymentMethod: z.enum(["pix", "card"]),
  giftMessage: z.string().max(500).nullable(),
});

/** Cria o pedido "aguardando pagamento". Preço, estoque e frete vêm do banco, nunca do navegador. */
export const placeOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => placeInput.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ids = data.items.map((i) => i.productId);
    const [{ data: products }, { data: ship }] = await Promise.all([
      supabaseAdmin.from("products").select("id, name, slug, price_cents, promo_price_cents, stock, status").in("id", ids),
      supabaseAdmin.from("shipping_options").select("*").eq("id", data.shippingOptionId).eq("active", true).maybeSingle(),
    ]);
    if (!ship) throw new Error("Escolha uma forma de entrega válida.");
    if (ship.kind === "delivery" && !data.address) throw new Error("Informe o endereço de entrega.");
    const priced = priceOrder(data.items, products ?? [], ship.price_cents);
    const { data: order, error } = await supabaseAdmin.from("shop_orders").insert({
      user_id: context.userId,
      customer_name: data.customer.name, customer_email: data.customer.email, customer_phone: data.customer.phone, customer_cpf: data.customer.cpf,
      address: ship.kind === "delivery" ? data.address : null,
      shipping_option_id: ship.id, shipping_name: ship.name, shipping_kind: ship.kind, shipping_cents: priced.shipping_cents,
      subtotal_cents: priced.subtotal_cents, total_cents: priced.total_cents,
      gift_message: data.giftMessage?.trim() || null, payment_method: data.paymentMethod,
    }).select("id, number").single();
    if (error || !order) { console.error("placeOrder", error?.message); throw new Error("Não foi possível registrar o pedido."); }
    const { error: e2 } = await supabaseAdmin.from("shop_order_items").insert(priced.lines.map((l) => ({ ...l, order_id: order.id })));
    if (e2) { await supabaseAdmin.from("shop_orders").delete().eq("id", order.id); throw new Error("Não foi possível registrar o pedido."); }
    return { id: order.id, number: order.number, paymentAvailable: Boolean(process.env["ASAAS_API_KEY"]) };
  });

export const listMyOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase.from("shop_orders").select("id, number, total_cents, payment_status, production_status, created_at").eq("user_id", context.userId).order("created_at", { ascending: false });
    return data ?? [];
  });

export const getMyOrder = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { data: order } = await context.supabase.from("shop_orders").select("*, shop_order_items(*)").eq("id", data.id).eq("user_id", context.userId).maybeSingle();
    if (!order) throw new Error("Pedido não encontrado.");
    const { admin_notes: _n, ...rest } = order;
    return rest;
  });

export const adminListOrders = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await admin(context);
    const { data, error } = await db.from("shop_orders").select("*, shop_order_items(*)").order("created_at", { ascending: false }).limit(500);
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const adminUpdateOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid(),
    production_status: z.enum(["received", "in_production", "ready", "shipped", "delivered", "canceled"]),
    tracking_code: z.string().max(100).nullable(),
    admin_notes: z.string().max(2000).nullable(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await admin(context);
    const { id, ...rest } = data;
    const { error } = await db.from("shop_orders").update(rest).eq("id", id);
    if (error) throw new Error(error.message);
    await db.from("admin_audit_log").insert({ admin_id: context.userId, action: "update_order", entity: "shop_orders", entity_id: id, details: rest });
    return { ok: true };
  });

export const adminListShipping = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await admin(context);
    return (await db.from("shipping_options").select("*").order("sort_order")).data ?? [];
  });

export const adminSaveShipping = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({
    id: z.string().uuid().optional(), name: z.string().min(1).max(80), kind: z.enum(["delivery", "pickup"]),
    price_cents: z.number().int().min(0), eta: z.string().max(80).nullable(), active: z.boolean(), sort_order: z.number().int(),
  }).parse(d))
  .handler(async ({ data, context }) => {
    const db = await admin(context);
    const { id, ...rest } = data;
    const { error } = id ? await db.from("shipping_options").update(rest).eq("id", id) : await db.from("shipping_options").insert(rest);
    if (error) throw new Error(error.message);
    await db.from("admin_audit_log").insert({ admin_id: context.userId, action: id ? "update_shipping" : "create_shipping", entity: "shipping_options", entity_id: id ?? null, details: rest });
    return { ok: true };
  });

export const adminSalesStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const db = await admin(context);
    const [{ data: orders }, { data: products }] = await Promise.all([
      db.from("shop_orders").select("total_cents, payment_status, production_status, created_at, shop_order_items(product_id, product_name, quantity, total_cents)"),
      db.from("products").select("id, name, stock, cost_cents, status"),
    ]);
    const all = orders ?? [];
    const paid = all.filter((o) => o.payment_status === "paid");
    const revenue = paid.reduce((s, o) => s + o.total_cents, 0);
    const since30 = Date.now() - 30 * 864e5;
    const revenue30 = paid.filter((o) => new Date(o.created_at).getTime() >= since30).reduce((s, o) => s + o.total_cents, 0);
    const sold = new Map<string, { name: string; qty: number; cents: number }>();
    let cost = 0;
    for (const o of paid) for (const it of o.shop_order_items) {
      const cur = sold.get(it.product_name) ?? { name: it.product_name, qty: 0, cents: 0 };
      cur.qty += it.quantity; cur.cents += it.total_cents; sold.set(it.product_name, cur);
      cost += (products?.find((p) => p.id === it.product_id)?.cost_cents ?? 0) * it.quantity;
    }
    return {
      orders: all.length, paidOrders: paid.length, revenue, revenue30,
      avgTicket: paid.length ? Math.round(revenue / paid.length) : 0,
      awaitingPayment: all.filter((o) => o.payment_status === "awaiting_payment").length,
      inProduction: all.filter((o) => o.production_status === "in_production").length,
      grossMargin: revenue - cost,
      topProducts: [...sold.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
      lowStock: (products ?? []).filter((p) => p.status === "active" && p.stock <= 3).map((p) => ({ name: p.name, stock: p.stock })),
    };
  });
