import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import {
  createMemory,
  createSimulatedOrder,
  getMyOrdersAndMemories,
} from "@/lib/memories.functions";
import { readDraft, clearDraft } from "@/lib/memory-draft";
import { downloadMemoryKit } from "@/lib/memory-kit";
import { getMusicInfo, isValidUrl } from "@/lib/music-url";

export const Route = createFileRoute("/_authenticated/memories/new")({
  validateSearch: (s: Record<string, unknown>) =>
    z.object({ orderId: z.string().optional() }).parse(s),
  head: () => ({ meta: [{ title: "Criar Aura Memory" }] }),
  component: WizardPage,
});

type LocalPhoto = {
  id: string;
  file: File;
  previewUrl: string;
  uploadedUrl?: string;
  failed?: boolean;
};

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_EXT = /\.(jpe?g|png|webp)$/i;

function isImageFile(f: File) {
  return ACCEPTED_TYPES.includes(f.type) || ACCEPTED_EXT.test(f.name);
}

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
  const [photos, setPhotos] = useState<LocalPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [musicEmbedFailed, setMusicEmbedFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<null | { memoryUrl: string; qrUrl: string; slug: string; recipientName: string }>(null);
  const [needsOrder, setNeedsOrder] = useState(false);
  const draftConsumed = useRef(false);

  // Consume public draft from /aura-memories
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

  // Resolve orderId
  useEffect(() => {
    if (orderId) return;
    fetchData().then(async (d) => {
      const memOrders = new Set(d.memories.map((m) => m.order_id));
      const available = d.orders.find((o) => !memOrders.has(o.id));
      if (available) {
        setOrderId(available.id);
        return;
      }
      try {
        const created = await simulateOrder({ data: { boxType: "Aura Memory" } });
        setOrderId(created.id);
      } catch {
        setNeedsOrder(true);
      }
    });
  }, [orderId, fetchData, simulateOrder]);

  // Revoke object URLs on unmount
  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reset embed-failed flag whenever the music URL changes
  useEffect(() => setMusicEmbedFailed(false), [spotifyUrl]);

  function handleFiles(files: FileList | null) {
    setPhotoError(null);
    if (!files || files.length === 0) return;
    const remaining = 5 - photos.length;
    if (remaining <= 0) {
      setPhotoError("Limite de 5 fotos atingido.");
      return;
    }
    const arr = Array.from(files).slice(0, remaining);
    const accepted: LocalPhoto[] = [];
    let rejected = 0;
    for (const file of arr) {
      if (!isImageFile(file)) {
        rejected++;
        continue;
      }
      accepted.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }
    if (rejected > 0) setPhotoError("Envie apenas arquivos de imagem (jpg, png, webp).");
    if (accepted.length) setPhotos((p) => [...p, ...accepted]);
  }

  function removePhoto(id: string) {
    setPhotos((ps) => {
      const target = ps.find((p) => p.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return ps.filter((p) => p.id !== id);
    });
  }

  async function uploadAll(): Promise<string[]> {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Não autenticado");
    const urls: string[] = [];
    for (const p of photos) {
      const ext = (p.file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${u.user.id}/photos/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("aura-memories")
        .upload(path, p.file, { contentType: p.file.type || "image/jpeg", upsert: false });
      if (upErr) throw upErr;
      const { data: pub } = supabase.storage.from("aura-memories").getPublicUrl(path);
      urls.push(pub.publicUrl);
    }
    return urls;
  }

  async function onFinish() {
    if (!orderId) return;
    setSubmitting(true);
    setError(null);
    try {
      const uploaded = await uploadAll();
      const result = await create({
        data: {
          orderId,
          recipientName,
          memoryTitle,
          message,
          spotifyUrl,
          coverPhoto: uploaded[0],
          galleryPhotos: uploaded,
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

  const musicInfo = useMemo(() => getMusicInfo(spotifyUrl), [spotifyUrl]);
  const showMusicInvalid = spotifyUrl.trim().length > 0 && !isValidUrl(spotifyUrl.trim());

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
          <div className="mt-10 mx-auto inline-block p-6 bg-white border border-[color:var(--ink)]/15">
            <img src={done.qrUrl} alt="QR Code" className="w-48 h-48 block" />
          </div>
          <a href={done.memoryUrl} target="_blank" rel="noreferrer" className="mt-6 inline-block text-sm font-mono border-b border-[color:var(--ink)] pb-0.5 break-all">
            {done.memoryUrl}
          </a>
          <div className="mt-10 flex flex-col gap-3 items-center">
            <button
              onClick={() => downloadMemoryKit({ qrDataUrl: done.qrUrl, recipientName: done.recipientName, memoryUrl: done.memoryUrl, slug: done.slug })}
              className="bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-[10px] tracking-[0.3em] uppercase hover:opacity-90 transition"
            >
              Baixar kit de impressão (PDF)
            </button>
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
              <p className="mt-3 text-sm text-[color:var(--stone)]">Até 5 fotos. A primeira será a capa. JPG, PNG ou WEBP.</p>
              <div className="mt-6 grid grid-cols-5 gap-2">
                {photos.map((p, i) => (
                  <div key={p.id} className="relative aspect-square border border-[color:var(--ink)]/15 bg-[color:var(--ink)]/5 overflow-hidden">
                    {!p.failed ? (
                      <img
                        src={p.previewUrl}
                        alt={p.file.name}
                        className="w-full h-full object-cover"
                        onError={() => setPhotos((ps) => ps.map((x) => (x.id === p.id ? { ...x, failed: true } : x)))}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[9px] tracking-editorial uppercase text-[color:var(--stone)] p-2 text-center">
                        Prévia indisponível
                      </div>
                    )}
                    {i === 0 && <span className="absolute top-1 left-1 bg-[color:var(--ink)] text-[color:var(--bone)] text-[8px] tracking-editorial uppercase px-1.5 py-0.5">Capa</span>}
                    <button onClick={() => removePhoto(p.id)} className="absolute top-1 right-1 bg-[color:var(--bone)] text-[color:var(--ink)] w-5 h-5 text-xs leading-none">×</button>
                  </div>
                ))}
                {photos.length < 5 && (
                  <label className="aspect-square border border-dashed border-[color:var(--ink)]/30 flex items-center justify-center cursor-pointer hover:bg-[color:var(--ink)]/5 text-2xl text-[color:var(--stone)]">
                    +
                    <input type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => { handleFiles(e.target.files); e.currentTarget.value = ""; }} />
                  </label>
                )}
              </div>
              {photoError && <p className="mt-3 text-xs text-red-600">{photoError}</p>}
              <p className="mt-2 text-[11px] text-[color:var(--stone)]">{photos.length}/5 fotos</p>
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-display text-4xl">Música.</h2>
              <p className="mt-3 text-sm text-[color:var(--stone)]">Cole o link de qualquer plataforma (Spotify, YouTube, Deezer, Apple Music...). Opcional.</p>
              <input
                value={spotifyUrl}
                onChange={(e) => setSpotifyUrl(e.target.value)}
                placeholder="https://..."
                className="mt-6 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]"
              />

              {showMusicInvalid && (
                <p className="mt-3 text-xs text-red-600">Insira um link válido de música.</p>
              )}

              {musicInfo && (
                <div className="mt-6">
                  {musicInfo.embedUrl && !musicEmbedFailed ? (
                    <iframe
                      key={musicInfo.embedUrl}
                      src={musicInfo.embedUrl}
                      width="100%"
                      height="152"
                      allow="encrypted-media; autoplay; clipboard-write; picture-in-picture"
                      loading="lazy"
                      className="border-0 rounded"
                      onError={() => setMusicEmbedFailed(true)}
                    />
                  ) : (
                    <div className="border border-[color:var(--ink)]/15 p-5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">Música adicionada</div>
                        <div className="mt-1 font-display text-lg truncate">{musicInfo.platform ?? "Link externo"}</div>
                        <a href={musicInfo.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs underline opacity-80 hover:opacity-100 break-all">
                          Abrir música ↗
                        </a>
                      </div>
                      <button onClick={() => setSpotifyUrl("")} className="text-[10px] tracking-editorial uppercase opacity-60 hover:opacity-100 shrink-0">
                        Remover
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {step === 5 && (
            <div>
              <h2 className="font-display text-4xl">Pré-visualização.</h2>
              <div className="mt-6 mx-auto max-w-sm border border-[color:var(--ink)]/15">
                {photos[0] && <img src={photos[0].previewUrl} alt="" className="w-full aspect-[4/5] object-cover" />}
                <div className="p-6">
                  <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">Para</div>
                  <div className="font-display text-3xl mt-1">{recipientName}</div>
                  <h3 className="mt-4 font-display text-xl italic">{memoryTitle}</h3>
                  <p className="mt-4 text-sm whitespace-pre-wrap leading-relaxed">{message}</p>
                  {photos.length > 1 && (
                    <div className="mt-4 grid grid-cols-4 gap-1">
                      {photos.slice(1).map((p) => (
                        <img key={p.id} src={p.previewUrl} alt="" className="aspect-square object-cover" />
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
