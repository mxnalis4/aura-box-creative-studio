import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { nanoid } from "nanoid";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const memoryInput = z.object({
  orderId: z.string().uuid(),
  recipientName: z.string().min(1).max(100),
  memoryTitle: z.string().min(1).max(120),
  message: z.string().min(1).max(800),
  spotifyUrl: z.string().url().max(500).optional().or(z.literal("")),
  coverPhoto: z.string().url().max(1000).optional(),
  galleryPhotos: z.array(z.string().url().max(1000)).max(5).default([]),
  photoCaptions: z.array(z.string().max(200)).max(5).default([]),
  surpriseMessage: z.string().max(800).optional().or(z.literal("")),
  finalMessage: z.string().max(400).optional().or(z.literal("")),
  musicTitle: z.string().max(120).optional().or(z.literal("")),
  musicArtist: z.string().max(120).optional().or(z.literal("")),
});


const SIGNED_URL_TTL = 60 * 60; // 1h

function extractStoragePath(url: string, bucket = "aura-memories"): string | null {
  // Matches both public and signed URL shapes
  const m = url.match(new RegExp(`/storage/v1/object/(?:public|sign)/${bucket}/([^?]+)`));
  return m ? decodeURIComponent(m[1]) : null;
}

async function signMaybe(
  admin: { storage: { from: (b: string) => { createSignedUrl: (p: string, t: number) => Promise<{ data: { signedUrl: string } | null }> } } },
  url: string | null,
): Promise<string | null> {
  if (!url) return null;
  const path = extractStoragePath(url);
  if (!path) return url;
  const { data } = await admin.storage.from("aura-memories").createSignedUrl(path, SIGNED_URL_TTL);
  return data?.signedUrl ?? null;
}

export const createMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => memoryInput.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .select("id, user_id")
      .eq("id", data.orderId)
      .maybeSingle();
    if (orderErr) throw new Error(orderErr.message);
    if (!order || order.user_id !== userId) {
      throw new Error("Pedido não encontrado.");
    }

    const { data: existing } = await supabase
      .from("aura_memories")
      .select("id")
      .eq("order_id", data.orderId)
      .maybeSingle();
    if (existing) throw new Error("Este pedido já possui uma Aura Memory.");

    const slug = nanoid(8).toLowerCase().replace(/[_-]/g, "x");

    const qrcode = await import("qrcode");
    const origin = process.env.PUBLIC_APP_URL || "https://aura-box-creative-studio.lovable.app";
    const memoryUrl = `${origin}/m/${slug}`;
    const qrDataUrl = await qrcode.toDataURL(memoryUrl, {
      width: 600,
      margin: 2,
      color: { dark: "#1a1a1a", light: "#f5f3ee" },
    });

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const base64 = qrDataUrl.split(",")[1];
    const qrBuffer = Buffer.from(base64, "base64");
    const qrPath = `${userId}/qr/${slug}.png`;
    const { error: upErr } = await supabaseAdmin.storage
      .from("aura-memories")
      .upload(qrPath, qrBuffer, { contentType: "image/png", upsert: true });
    if (upErr) throw new Error(upErr.message);

    // Store the storage path (not a public URL) so we can sign on read.
    const { data: created, error: insErr } = await supabase
      .from("aura_memories")
      .insert({
        user_id: userId,
        order_id: data.orderId,
        recipient_name: data.recipientName,
        memory_title: data.memoryTitle,
        message: data.message,
        spotify_url: data.spotifyUrl || null,
        cover_photo: data.coverPhoto || null,
        gallery_photos: data.galleryPhotos,
        photo_captions: data.photoCaptions,
        surprise_message: data.surpriseMessage || null,
        final_message: data.finalMessage || null,
        music_title: data.musicTitle || null,
        music_artist: data.musicArtist || null,
        slug,
        qr_code_url: qrPath,
      })

      .select()
      .single();
    if (insErr) throw new Error(insErr.message);

    const { data: signedQr } = await supabaseAdmin.storage
      .from("aura-memories")
      .createSignedUrl(qrPath, SIGNED_URL_TTL);

    return { id: created.id, slug, memoryUrl, qrUrl: signedQr?.signedUrl ?? "" };
  });

export const getMyOrdersAndMemories = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const [{ data: orders }, { data: memories }] = await Promise.all([
      supabase
        .from("orders")
        .select("id, box_type, status, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("aura_memories")
        .select("id, order_id, slug, recipient_name, memory_title, qr_code_url, created_at")
        .eq("user_id", userId)
        .order("created_at", { ascending: false }),
    ]);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const signedMemories = await Promise.all(
      (memories ?? []).map(async (m) => ({
        ...m,
        qr_code_url: m.qr_code_url ? await signMaybe(supabaseAdmin, m.qr_code_url) : null,
      })),
    );

    return { orders: orders ?? [], memories: signedMemories };
  });

export const createSimulatedOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ boxType: z.string().min(1).max(50) }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: order, error } = await supabase
      .from("orders")
      .insert({ user_id: userId, box_type: data.boxType, status: "paid" })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return { id: order.id };
  });

export const getMemoryBySlug = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ slug: z.string().min(1).max(50) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: memory, error } = await supabaseAdmin
      .from("aura_memories")
      .select(
        "recipient_name, memory_title, message, spotify_url, cover_photo, gallery_photos, photo_captions, surprise_message, final_message, music_title, music_artist, slug, status, created_at",
      )
      .eq("slug", data.slug)
      .eq("status", "active")
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!memory) return null;

    const cover = await signMaybe(supabaseAdmin, memory.cover_photo);
    const gallery = Array.isArray(memory.gallery_photos)
      ? await Promise.all(
          (memory.gallery_photos as string[]).map((u) => signMaybe(supabaseAdmin, u)),
        )
      : [];
    const captions = Array.isArray(memory.photo_captions)
      ? (memory.photo_captions as string[]).map((c) => (typeof c === "string" ? c : ""))
      : [];

    return {
      ...memory,
      cover_photo: cover,
      gallery_photos: gallery.filter(Boolean) as string[],
      photo_captions: captions,
    };

  });

async function assertAdmin(
  userId: string,
  supabase: { rpc: (fn: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null }> },
) {
  const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (!isAdmin) throw new Error("Acesso negado.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const listAllMemoriesAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const supabaseAdmin = await assertAdmin(context.userId, context.supabase);

    const { data, error } = await supabaseAdmin
      .from("aura_memories")
      .select(
        "id, slug, recipient_name, memory_title, qr_code_url, created_at, order_id, user_id, status, view_count, profiles:profiles!aura_memories_user_id_fkey(email, full_name)",
      )
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);

    const signed = await Promise.all(
      (data ?? []).map(async (m) => ({
        ...m,
        qr_code_url: m.qr_code_url ? await signMaybe(supabaseAdmin, m.qr_code_url) : null,
      })),
    );
    return signed;
  });

export const getAdminDashboardStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const supabaseAdmin = await assertAdmin(context.userId, context.supabase);
    const [{ data: memories }, { count: ordersCount }] = await Promise.all([
      supabaseAdmin.from("aura_memories").select("id, status, view_count, order_id"),
      supabaseAdmin.from("orders").select("id", { count: "exact", head: true }),
    ]);
    const rows = memories ?? [];
    const total = rows.length;
    const active = rows.filter((r) => r.status === "active").length;
    const disabled = rows.filter((r) => r.status === "disabled").length;
    const totalViews = rows.reduce((s, r) => s + (r.view_count ?? 0), 0);
    const linkedOrders = new Set(rows.map((r) => r.order_id)).size;
    return { total, active, disabled, totalViews, linkedOrders, totalOrders: ordersCount ?? 0 };
  });

export const updateMemoryAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        id: z.string().uuid(),
        recipient_name: z.string().min(1).max(100).optional(),
        memory_title: z.string().min(1).max(120).optional(),
        message: z.string().min(1).max(800).optional(),
        spotify_url: z.string().max(500).nullable().optional(),
        status: z.enum(["active", "disabled"]).optional(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const supabaseAdmin = await assertAdmin(context.userId, context.supabase);
    const { id, ...patch } = data;
    const { error } = await supabaseAdmin.from("aura_memories").update(patch).eq("id", id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteMemoryAdmin = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const supabaseAdmin = await assertAdmin(context.userId, context.supabase);
    const { error } = await supabaseAdmin.from("aura_memories").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

// ───── Auto-save: backup remoto do rascunho ─────

const draftDataSchema = z.object({
  step: z.number().int().min(1).max(5),
  recipientName: z.string().max(100).default(""),
  memoryTitle: z.string().max(120).default(""),
  message: z.string().max(800).default(""),
  spotifyUrl: z.string().max(500).default(""),
  musicTitle: z.string().max(120).default(""),
  musicArtist: z.string().max(120).default(""),
  surpriseMessage: z.string().max(800).default(""),
  finalMessage: z.string().max(400).default(""),
  captions: z.array(z.string().max(200)).max(5).default([]),
  photos: z
    .array(
      z.object({
        id: z.string().max(64),
        url: z.string().url().max(1000),
        path: z.string().max(500),
        name: z.string().max(200),
      }),
    )
    .max(5)
    .default([]),
});

export const upsertMemoryDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ orderId: z.string().uuid(), data: draftDataSchema }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { error } = await supabase.from("memory_drafts").upsert(
      { user_id: userId, order_id: data.orderId, data: data.data, updated_at: new Date().toISOString() },
      { onConflict: "user_id,order_id" },
    );
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const getMemoryDraft = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    const { data: row } = await supabase
      .from("memory_drafts")
      .select("data, updated_at")
      .eq("user_id", userId)
      .eq("order_id", data.orderId)
      .maybeSingle();
    return row ?? null;
  });

export const deleteMemoryDraft = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ orderId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    await supabase
      .from("memory_drafts")
      .delete()
      .eq("user_id", userId)
      .eq("order_id", data.orderId);
    return { ok: true };
  });

// Contagem pública de visualizações (chamada pela página /m/$slug).
export const incrementMemoryView = createServerFn({ method: "POST" })
  .inputValidator((data) => z.object({ slug: z.string().min(1).max(50) }).parse(data))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.rpc("increment_memory_view", { _slug: data.slug });
    return { ok: true };
  });
