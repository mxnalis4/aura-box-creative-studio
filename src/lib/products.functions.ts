import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createClient } from "@supabase/supabase-js";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";

export type Product = Database["public"]["Tables"]["products"]["Row"];
const BUCKET = "product-images";

async function adminClient(supabase: { rpc: (fn: "has_role", a: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> }, userId: string) {
  const { data } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!data) throw new Error("Acesso negado.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const listPublicProducts = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  const client = createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { data, error } = await client
    .from("products")
    .select("id, slug, name, short_description, description, price_cents, promo_price_cents, category, main_image, gallery, stock, status, contents, sort_order")
    .in("status", ["active", "sold_out"])
    .order("sort_order");
  if (error) {
    console.error("listPublicProducts", error.message);
    return [];
  }
  return data ?? [];
});

export const listProductsAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await adminClient(context.supabase, context.userId);
    const { data, error } = await admin.from("products").select("*").order("sort_order");
    if (error) throw new Error(error.message);
    return data ?? [];
  });

const productInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().min(1).max(80).regex(/^[a-z0-9-]+$/, "Use letras minúsculas, números e hífens."),
  name: z.string().min(1).max(120),
  short_description: z.string().max(300).nullable(),
  description: z.string().max(5000).nullable(),
  price_cents: z.number().int().min(0),
  promo_price_cents: z.number().int().min(0).nullable(),
  category: z.string().max(80).nullable(),
  main_image: z.string().url().max(1000).nullable(),
  gallery: z.array(z.string().url().max(1000)).max(20),
  stock: z.number().int().min(0),
  weight_grams: z.number().int().min(0),
  length_cm: z.number().min(0),
  width_cm: z.number().min(0),
  height_cm: z.number().min(0),
  status: z.enum(["active", "inactive", "sold_out"]),
  contents: z.string().max(3000).nullable(),
  sort_order: z.number().int(),
});
export type ProductInput = z.infer<typeof productInput>;

export const saveProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => productInput.parse(d))
  .handler(async ({ data, context }) => {
    if (data.promo_price_cents !== null && data.promo_price_cents >= data.price_cents)
      throw new Error("O preço promocional deve ser menor que o preço de venda.");
    const admin = await adminClient(context.supabase, context.userId);
    const { id, ...rest } = data;
    const q = id
      ? admin.from("products").update(rest).eq("id", id).select("id").single()
      : admin.from("products").insert(rest).select("id").single();
    const { data: row, error } = await q;
    if (error) throw new Error(error.code === "23505" ? "Já existe um produto com esse identificador." : error.message);
    return { id: row.id };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const admin = await adminClient(context.supabase, context.userId);
    const { error } = await admin.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const reorderProducts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { ids: string[] }) => z.object({ ids: z.array(z.string().uuid()).max(200) }).parse(d))
  .handler(async ({ data, context }) => {
    const admin = await adminClient(context.supabase, context.userId);
    await Promise.all(data.ids.map((id, i) => admin.from("products").update({ sort_order: i + 1 }).eq("id", id)));
    return { ok: true };
  });

export const createProductUpload = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { filename: string }) => z.object({ filename: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data, context }) => {
    const admin = await adminClient(context.supabase, context.userId);
    const { data: bucket } = await admin.storage.getBucket(BUCKET);
    if (!bucket) {
      await admin.storage.createBucket(BUCKET, {
        public: true,
        fileSizeLimit: 8 * 1024 * 1024,
        allowedMimeTypes: ["image/jpeg", "image/png", "image/webp"],
      });
    }
    const ext = (data.filename.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "");
    const path = `${crypto.randomUUID()}.${ext}`;
    const { data: signed, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !signed) throw new Error("Não foi possível preparar o envio da imagem.");
    const { data: pub } = admin.storage.from(BUCKET).getPublicUrl(path);
    return { path, token: signed.token, publicUrl: pub.publicUrl };
  });
