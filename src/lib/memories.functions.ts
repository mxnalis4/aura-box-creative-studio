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
});

export const createMemory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => memoryInput.parse(data))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    // Verify order belongs to user and has no memory yet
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

    // Generate QR code (server-side)
    const qrcode = await import("qrcode");
    const origin = process.env.PUBLIC_APP_URL || "https://aura-box-creative-studio.lovable.app";
    const memoryUrl = `${origin}/m/${slug}`;
    const qrDataUrl = await qrcode.toDataURL(memoryUrl, {
      width: 600,
      margin: 2,
      color: { dark: "#1a1a1a", light: "#f5f3ee" },
    });

    // Upload QR PNG to storage
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const base64 = qrDataUrl.split(",")[1];
    const qrBuffer = Buffer.from(base64, "base64");
    const qrPath = `${userId}/qr/${slug}.png`;
    const { error: upErr } = await supabaseAdmin.storage
      .from("aura-memories")
      .upload(qrPath, qrBuffer, { contentType: "image/png", upsert: true });
    if (upErr) throw new Error(upErr.message);

    const { data: pub } = supabaseAdmin.storage
      .from("aura-memories")
      .getPublicUrl(qrPath);
    const qrUrl = pub.publicUrl;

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
        slug,
        qr_code_url: qrUrl,
      })
      .select()
      .single();
    if (insErr) throw new Error(insErr.message);

    return { id: created.id, slug, memoryUrl, qrUrl };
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
    return { orders: orders ?? [], memories: memories ?? [] };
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
        "recipient_name, memory_title, message, spotify_url, cover_photo, gallery_photos, slug, created_at"
      )
      .eq("slug", data.slug)
      .maybeSingle();
    if (error) throw new Error(error.message);
    return memory;
  });

export const listAllMemoriesAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context;
    const { data: isAdmin } = await supabase.rpc("has_role", {
      _user_id: userId,
      _role: "admin",
    });
    if (!isAdmin) throw new Error("Acesso negado.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("aura_memories")
      .select(
        "id, slug, recipient_name, memory_title, qr_code_url, created_at, order_id, user_id, profiles:profiles!aura_memories_user_id_fkey(email, full_name)"
      )
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });
