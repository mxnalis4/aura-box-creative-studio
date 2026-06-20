import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import {
  createMemory,
  createSimulatedOrder,
  getMyOrdersAndMemories,
} from "@/lib/memories.functions";
import { readDraft, clearDraft } from "@/lib/memory-draft";
import { downloadMemoryKit } from "@/lib/memory-kit";

export const Route = createFileRoute("/_authenticated/memories/new")({
  validateSearch: (s: Record<string, unknown>) =>
    z.object({ orderId: z.string().optional() }).parse(s),
  head: () => ({ meta: [{ title: "Criar Aura Memory" }] }),
  component: WizardPage,
});

function WizardPage() {
  const { orderId: orderIdParam } = Route.useSearch();
  const navigate = useNavigate();
  const fetchData = useServerFn(getMyOrdersAndMemories);
  const create = useServerFn(createMemory);
  const simulateOrder = useServerFn(createSimulatedOrder);

  const [step, setStep] = useState(1);
  const [orderId, setOrderId] = useState<string | null>(orderIdParam ?? null);
  const [recipientName, setRecipientName] = useState("");
  const [memoryTitle, setMemoryTitle] = useState("");
  const [message, setMessage] = useState("");
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<null | { memoryUrl: string; qrUrl: string; slug: string; recipientName: string }>(null);
  const [needsOrder, setNeedsOrder] = useState(false);
  const draftConsumed = useRef(false);

  // Consome rascunho público (se vier de /aura-memories) — preenche os campos
  // e auto-cria um pedido se o usuário não tiver nenhum.
  useEffect(() => {
    if (draftConsumed.current) return;
    const draft = readDraft();
    if (!draft) return;
    draftConsumed.current = true;
    setRecipientName(draft.recipientName);
    setMemoryTitle(draft.memoryTitle || `Para ${draft.recipientName}`);
    setMessage(draft.message);
    setSpotifyUrl(draft.spotifyUrl);
    clearDraft();
  }, []);

  // Resolve orderId if missing: pick first order without memory; cria simulado se nenhum.
  useEffect(() => {
    if (orderId) return;
    fetchData().then(async (d) => {
      const memOrders = new Set(d.memories.map((m) => m.order_id));
      const available = d.orders.find((o) => !memOrders.has(o.id));
      if (available) {
        setOrderId(available.id);
        return;
      }
      // Sem pedido disponível: enquanto o checkout Stripe não está plugado,
      // criamos um pedido "Aura Memory standalone" para que o usuário consiga
      // finalizar a memória do mesmo jeito.
      try {
        const created = await simulateOrder({ data: { boxType: "Aura Memory" } });
        setOrderId(created.id);
      } catch {
        setNeedsOrder(true);
      }
    });
  }, [orderId, fetchData, simulateOrder]);

  async function handleUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    const remaining = 5 - photos.length;
    const arr = Array.from(files).slice(0, remaining);
    setUploading(true);
    try {
      const { data: u } = await supabase.auth.getUser();
      if (!u.user) throw new Error("Não autenticado");
      const uploaded: string[] = [];
      for (const file of arr) {
        const ext = file.name.split(".").pop() || "jpg";
        const path = `${u.user.id}/photos/${crypto.randomUUID()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("aura-memories")
          .upload(path, file, { contentType: file.type, upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage.from("aura-memories").getPublicUrl(path);
        uploaded.push(pub.publicUrl);
      }
      setPhotos((p) => [...p, ...uploaded]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro no upload");
    } finally {
      setUploading(false);
    }
  }

  async function onFinish() {
    if (!orderId) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await create({
        data: {
          orderId,
          recipientName,
          memoryTitle,
          message,
          spotifyUrl,
          coverPhoto: photos[0],
          galleryPhotos: photos,
        },
      });
      setDone({ memoryUrl: result.memoryUrl, qrUrl: result.qrUrl, slug: result.slug, recipientName });
      navigate({ to: "/memoria-cadastrada", search: { slug: result.slug } });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro ao criar");
    } finally {
      setSubmitting(false);
    }
  }

  if (needsOrder) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 bg-[color:var(--bone)]">
        <div className="max-w-md text-center">
          <h1 className="font-display text-4xl">Você ainda não tem uma Aura Box</h1>
          <p className="mt-4 text-sm text-[color:var(--stone)]">
            Para criar uma Aura Memory, é necessário possuir uma Aura Box.
          </p>
          <Link
            to="/"
            hash="boxes"
            className="mt-8 inline-block bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase"
          >
            Montar minha Aura Box
          </Link>
          <div className="mt-4">
            <Link to="/_authenticated/memories" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">
              ou simular uma compra (teste)
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-[color:var(--bone)]">
        <div className="max-w-md text-center animate-fade-up">
          <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Memória criada</div>
          <h1 className="mt-6 font-display text-5xl leading-none">
            Pronta para ser <span className="italic">revisitada.</span>
          </h1>
          <p className="mt-6 text-sm text-[color:var(--stone)] font-light leading-relaxed">
            Imprima o QR Code e coloque dentro da box. Quem receber, escaneia e abre a memória.
          </p>

          <div className="mt-10 mx-auto inline-block p-6 bg-white border border-[color:var(--ink)]/15">
            <img src={done.qrUrl} alt="QR Code" className="w-48 h-48 block" />
          </div>

          <p className="mt-8 text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">Link da memória</p>
          <a
            href={done.memoryUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block text-sm font-mono border-b border-[color:var(--ink)] pb-0.5 break-all"
          >
            {done.memoryUrl}
          </a>

          <div className="mt-10 flex flex-col gap-3 items-center">
            <button
              onClick={() =>
                downloadMemoryKit({
                  qrDataUrl: done.qrUrl,
                  recipientName: done.recipientName,
                  memoryUrl: done.memoryUrl,
                  slug: done.slug,
                })
              }
              className="bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-[10px] tracking-[0.3em] uppercase hover:opacity-90 transition"
            >
              Baixar kit de impressão (PDF)
            </button>
            <a
              href={done.qrUrl}
              download={`aura-${done.slug}.png`}
              className="text-[10px] tracking-[0.3em] uppercase opacity-70 hover:opacity-100 pt-2"
            >
              Apenas o QR (PNG)
            </a>
            <Link to="/_authenticated/memories" className="mt-4 text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">
              Ver minhas memórias →
            </Link>
          </div>
        </div>
      </div>
    );
  }


  const canNext = {
    1: recipientName.trim() && memoryTitle.trim(),
    2: message.trim().length >= 10,
    3: photos.length >= 1,
    4: true,
  }[step];

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] px-6 py-12">
      <div className="mx-auto max-w-xl">
        <Link to="/_authenticated/memories" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">← Cancelar</Link>

        <div className="mt-8 flex items-center gap-2 text-xs tracking-editorial uppercase text-[color:var(--stone)]">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${n <= step ? "bg-[color:var(--ink)]" : "bg-[color:var(--ink)]/20"}`} />
              {n < 5 && <span className="h-px w-6 bg-[color:var(--ink)]/20" />}
            </div>
          ))}
          <span className="ml-auto">Etapa {step} de 5</span>
        </div>

        <div className="mt-10">
          {step === 1 && (
            <div>
              <h2 className="font-display text-4xl">Para quem é essa memória?</h2>
              <div className="mt-8 space-y-5">
                <div>
                  <label className="text-xs tracking-editorial uppercase">Nome do presenteado</label>
                  <input value={recipientName} onChange={(e) => setRecipientName(e.target.value)} maxLength={100} className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
                </div>
                <div>
                  <label className="text-xs tracking-editorial uppercase">Título da memória</label>
                  <input value={memoryTitle} onChange={(e) => setMemoryTitle(e.target.value)} maxLength={120} placeholder="Nosso primeiro ano" className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <h2 className="font-display text-4xl">Sua mensagem.</h2>
              <p className="mt-3 text-sm text-[color:var(--stone)]">O coração da memória. Escreva com calma.</p>
              <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={800} rows={9} className="mt-6 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)] resize-none" />
              <div className="mt-2 text-xs text-[color:var(--stone)] text-right">{message.length}/800</div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-display text-4xl">Fotos.</h2>
              <p className="mt-3 text-sm text-[color:var(--stone)]">Até 5 fotos. A primeira será a capa.</p>
              <div className="mt-6 grid grid-cols-5 gap-2">
                {photos.map((p, i) => (
                  <div key={p} className="relative aspect-square border border-[color:var(--ink)]/15">
                    <img src={p} alt="" className="w-full h-full object-cover" />
                    {i === 0 && <span className="absolute top-1 left-1 bg-[color:var(--ink)] text-[color:var(--bone)] text-[8px] tracking-editorial uppercase px-1.5 py-0.5">Capa</span>}
                    <button onClick={() => setPhotos((ps) => ps.filter((_, j) => j !== i))} className="absolute top-1 right-1 bg-[color:var(--bone)] text-[color:var(--ink)] w-5 h-5 text-xs">×</button>
                  </div>
                ))}
                {photos.length < 5 && (
                  <label className="aspect-square border border-dashed border-[color:var(--ink)]/30 flex items-center justify-center cursor-pointer hover:bg-[color:var(--ink)]/5 text-2xl text-[color:var(--stone)]">
                    +
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
                  </label>
                )}
              </div>
              {uploading && <p className="mt-3 text-xs text-[color:var(--stone)]">Enviando...</p>}
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-display text-4xl">Música.</h2>
              <p className="mt-3 text-sm text-[color:var(--stone)]">Cole o link de uma música do Spotify (opcional).</p>
              <input value={spotifyUrl} onChange={(e) => setSpotifyUrl(e.target.value)} placeholder="https://open.spotify.com/track/..." className="mt-6 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
              {spotifyUrl && spotifyUrl.includes("spotify.com") && (
                <div className="mt-6">
                  <iframe
                    src={spotifyUrl.replace("open.spotify.com/", "open.spotify.com/embed/")}
                    width="100%"
                    height="152"
                    allow="encrypted-media"
                    className="border-0"
                  />
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div>
              <h2 className="font-display text-4xl">Pré-visualização.</h2>
              <div className="mt-6 mx-auto max-w-sm border border-[color:var(--ink)]/15">
                {photos[0] && <img src={photos[0]} alt="" className="w-full aspect-[4/5] object-cover" />}
                <div className="p-6">
                  <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">Para</div>
                  <div className="font-display text-3xl mt-1">{recipientName}</div>
                  <h3 className="mt-4 font-display text-xl italic">{memoryTitle}</h3>
                  <p className="mt-4 text-sm whitespace-pre-wrap leading-relaxed">{message}</p>
                  {photos.length > 1 && (
                    <div className="mt-4 grid grid-cols-4 gap-1">
                      {photos.slice(1).map((p) => (
                        <img key={p} src={p} alt="" className="aspect-square object-cover" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {error && <p className="mt-6 text-xs text-red-600">{error}</p>}

        <div className="mt-10 flex items-center justify-between">
          <button
            disabled={step === 1}
            onClick={() => setStep(step - 1)}
            className="text-xs tracking-editorial uppercase opacity-60 disabled:opacity-20"
          >
            ← Voltar
          </button>
          {step < 5 ? (
            <button
              disabled={!canNext}
              onClick={() => setStep(step + 1)}
              className="bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase disabled:opacity-30"
            >
              Continuar →
            </button>
          ) : (
            <button
              disabled={submitting || !orderId}
              onClick={onFinish}
              className="bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase disabled:opacity-30"
            >
              {submitting ? "Criando..." : "Finalizar memória"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
