import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import {
  createMemory,
  createSimulatedOrder,
  deleteMemoryDraft,
  getMemoryDraft,
  getMyOrdersAndMemories,
  upsertMemoryDraft,
} from "@/lib/memories.functions";
import { readDraft, clearDraft } from "@/lib/memory-draft";
import {
  AutosaveDraft,
  EMPTY_DRAFT,
  clearLocalDraft,
  isDraftMeaningful,
  readLocalDraft,
  writeLocalDraft,
  type DraftPhoto,
} from "@/lib/memory-autosave";
import { downloadMemoryKit } from "@/lib/memory-kit";
import { getMusicInfo, isValidUrl } from "@/lib/music-url";

export const Route = createFileRoute("/_authenticated/memories/new")({
  validateSearch: (s: Record<string, unknown>) =>
    z.object({ orderId: z.string().optional() }).parse(s),
  head: () => ({ meta: [{ title: "Criar Aura Memory" }] }),
  component: WizardPage,
});

type UploadingPhoto = DraftPhoto & { uploading?: boolean; failed?: boolean };

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ACCEPTED_EXT = /\.(jpe?g|png|webp)$/i;
const isImageFile = (f: File) =>
  ACCEPTED_TYPES.includes(f.type) || ACCEPTED_EXT.test(f.name);

type SaveStatus = "idle" | "saving" | "saved" | "offline";

function WizardPage() {
  const { orderId: orderIdParam } = Route.useSearch();
  const navigate = useNavigate();
  const fetchData = useServerFn(getMyOrdersAndMemories);
  const create = useServerFn(createMemory);
  const simulateOrder = useServerFn(createSimulatedOrder);
  const remoteUpsert = useServerFn(upsertMemoryDraft);
  const remoteGet = useServerFn(getMemoryDraft);
  const remoteDelete = useServerFn(deleteMemoryDraft);

  const [userId, setUserId] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [orderId, setOrderId] = useState<string | null>(orderIdParam ?? null);
  const [recipientName, setRecipientName] = useState("");
  const [memoryTitle, setMemoryTitle] = useState("");
  const [message, setMessage] = useState("");
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [musicTitle, setMusicTitle] = useState("");
  const [musicArtist, setMusicArtist] = useState("");
  const [surpriseMessage, setSurpriseMessage] = useState("");
  const [finalMessage, setFinalMessage] = useState("");
  const [captions, setCaptions] = useState<string[]>([]);
  const [photos, setPhotos] = useState<UploadingPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [musicEmbedFailed, setMusicEmbedFailed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<null | { memoryUrl: string; qrUrl: string; slug: string; recipientName: string }>(null);
  const [needsOrder, setNeedsOrder] = useState(false);
  const [restoreCandidate, setRestoreCandidate] = useState<AutosaveDraft | null>(null);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
  const draftConsumed = useRef(false);
  const hydrated = useRef(false);
  const remoteDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Resolve current user once
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUserId(data.user?.id ?? null));
  }, []);

  // Consume public-form draft only when nothing else is loaded
  useEffect(() => {
    if (draftConsumed.current) return;
    const draft = readDraft();
    if (!draft) return;
    draftConsumed.current = true;
    setRecipientName((v) => v || draft.recipientName);
    setMemoryTitle((v) => v || draft.memoryTitle || `Para ${draft.recipientName}`);
    setMessage((v) => v || draft.message);
    setSpotifyUrl((v) => v || draft.spotifyUrl);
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

  // Look for an existing draft (local first, then remote) once user+order known
  useEffect(() => {
    if (!userId || !orderId || hydrated.current) return;
    (async () => {
      const local = readLocalDraft(userId, orderId);
      let candidate: AutosaveDraft | null = local;
      try {
        const remote = await remoteGet({ data: { orderId } });
        if (remote?.data) {
          const remoteDraft: AutosaveDraft = { ...EMPTY_DRAFT, ...(remote.data as Partial<AutosaveDraft>), updatedAt: new Date(remote.updated_at as string).getTime() };
          if (!local || (remoteDraft.updatedAt ?? 0) > (local.updatedAt ?? 0)) {
            candidate = remoteDraft;
          }
        }
      } catch {
        /* offline or no remote draft */
      }
      hydrated.current = true;
      if (isDraftMeaningful(candidate)) {
        setRestoreCandidate(candidate);
      }
    })();
  }, [userId, orderId, remoteGet]);

  function applyDraft(d: AutosaveDraft) {
    setStep(d.step || 1);
    setRecipientName(d.recipientName || "");
    setMemoryTitle(d.memoryTitle || "");
    setMessage(d.message || "");
    setSpotifyUrl(d.spotifyUrl || "");
    setMusicTitle(d.musicTitle || "");
    setMusicArtist(d.musicArtist || "");
    setSurpriseMessage(d.surpriseMessage || "");
    setFinalMessage(d.finalMessage || "");
    setCaptions(d.captions ?? []);
    setPhotos((d.photos ?? []).map((p) => ({ ...p })));
    setRestoreCandidate(null);
  }

  async function dismissDraft() {
    setRestoreCandidate(null);
    if (userId && orderId) {
      clearLocalDraft(userId, orderId);
      try { await remoteDelete({ data: { orderId } }); } catch { /* ignore */ }
    }
  }

  // Autosave: local instant + remote debounced
  useEffect(() => {
    if (!userId || !orderId || !hydrated.current || restoreCandidate) return;
    const persistedPhotos: DraftPhoto[] = photos
      .filter((p) => p.url && !p.uploading)
      .map(({ id, url, path, name }) => ({ id, url, path, name }));
    const draft: AutosaveDraft = {
      step, recipientName, memoryTitle, message, spotifyUrl,
      musicTitle, musicArtist, surpriseMessage, finalMessage, captions,
      photos: persistedPhotos,
      updatedAt: Date.now(),
    };
    writeLocalDraft(userId, orderId, draft);
    setSaveStatus("saving");
    if (remoteDebounce.current) clearTimeout(remoteDebounce.current);
    remoteDebounce.current = setTimeout(() => {
      remoteUpsert({ data: { orderId, data: draft } })
        .then(() => setSaveStatus("saved"))
        .catch(() => setSaveStatus("offline"));
    }, 2500);
    return () => {
      if (remoteDebounce.current) clearTimeout(remoteDebounce.current);
    };
  }, [step, recipientName, memoryTitle, message, spotifyUrl, musicTitle, musicArtist, surpriseMessage, finalMessage, captions, photos, userId, orderId, restoreCandidate, remoteUpsert]);

  useEffect(() => setMusicEmbedFailed(false), [spotifyUrl]);

  // Upload one photo immediately to draft folder
  const uploadOne = useCallback(async (file: File): Promise<DraftPhoto> => {
    if (!userId || !orderId) throw new Error("Não autenticado");
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    const id = crypto.randomUUID();
    const path = `${userId}/drafts/${orderId}/${id}.${ext}`;
    const { error: upErr } = await supabase.storage
      .from("aura-memories")
      .upload(path, file, { contentType: file.type || "image/jpeg", upsert: false });
    if (upErr) throw upErr;
    const { data: pub } = supabase.storage.from("aura-memories").getPublicUrl(path);
    return { id, url: pub.publicUrl, path, name: file.name };
  }, [userId, orderId]);

  async function handleFiles(files: FileList | null) {
    setPhotoError(null);
    if (!files || files.length === 0) return;
    const remaining = 5 - photos.length;
    if (remaining <= 0) { setPhotoError("Limite de 5 fotos atingido."); return; }
    const arr = Array.from(files).slice(0, remaining);
    let rejected = 0;
    const placeholders: UploadingPhoto[] = [];
    const tasks: { ph: UploadingPhoto; file: File }[] = [];
    for (const file of arr) {
      if (!isImageFile(file)) { rejected++; continue; }
      const ph: UploadingPhoto = {
        id: crypto.randomUUID(),
        url: URL.createObjectURL(file),
        path: "",
        name: file.name,
        uploading: true,
      };
      placeholders.push(ph);
      tasks.push({ ph, file });
    }
    if (rejected > 0) setPhotoError("Envie apenas arquivos de imagem (jpg, png, webp).");
    if (!placeholders.length) return;
    setPhotos((p) => [...p, ...placeholders]);

    for (const { ph, file } of tasks) {
      try {
        const real = await uploadOne(file);
        setPhotos((ps) => ps.map((x) => x.id === ph.id ? { ...real, uploading: false } : x));
        try { URL.revokeObjectURL(ph.url); } catch { /* ignore */ }
      } catch {
        setPhotos((ps) => ps.map((x) => x.id === ph.id ? { ...x, failed: true, uploading: false } : x));
      }
    }
  }

  async function removePhoto(id: string) {
    const target = photos.find((p) => p.id === id);
    setPhotos((ps) => ps.filter((p) => p.id !== id));
    if (target?.path) {
      try { await supabase.storage.from("aura-memories").remove([target.path]); } catch { /* ignore */ }
    }
    if (target && target.url.startsWith("blob:")) {
      try { URL.revokeObjectURL(target.url); } catch { /* ignore */ }
    }
  }

  async function onFinish() {
    if (!orderId) return;
    if (photos.some((p) => p.uploading)) {
      setError("Aguarde o upload das fotos terminar.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const uploaded = photos.map((p) => p.url);
      const result = await create({
        data: {
          orderId,
          recipientName,
          memoryTitle,
          message,
          spotifyUrl,
          coverPhoto: uploaded[0],
          galleryPhotos: uploaded,
          photoCaptions: photos.map((_, i) => captions[i] ?? ""),
          surpriseMessage,
          finalMessage,
          musicTitle,
          musicArtist,
        },
      });
      // Clean up draft
      if (userId) clearLocalDraft(userId, orderId);
      try { await remoteDelete({ data: { orderId } }); } catch { /* ignore */ }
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
          <p className="mt-4 text-sm text-[color:var(--stone)]">Para criar uma Aura Memory, é necessário possuir uma Aura Box.</p>
          <Link to="/" hash="boxes" className="mt-8 inline-block bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase">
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
          <h1 className="mt-6 font-display text-5xl leading-none">Pronta para ser <span className="italic">revisitada.</span></h1>
          <div className="mt-10 mx-auto inline-block p-6 bg-white border border-[color:var(--ink)]/15">
            <img src={done.qrUrl} alt="QR Code" className="w-48 h-48 block" />
          </div>
          <a href={done.memoryUrl} target="_blank" rel="noreferrer" className="mt-6 inline-block text-sm font-mono border-b border-[color:var(--ink)] pb-0.5 break-all">{done.memoryUrl}</a>
          <div className="mt-10 flex flex-col gap-3 items-center">
            <button onClick={() => downloadMemoryKit({ qrDataUrl: done.qrUrl, recipientName: done.recipientName, memoryUrl: done.memoryUrl, slug: done.slug })} className="bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-[10px] tracking-[0.3em] uppercase hover:opacity-90 transition">
              Baixar kit de impressão (PDF)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const canNext = {
    1: recipientName.trim() && memoryTitle.trim(),
    2: message.trim().length >= 10,
    3: photos.length >= 1 && photos.every((p) => !p.uploading && !p.failed),
    4: true,
  }[step];

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] px-6 py-12">
      {/* Restore prompt */}
      {restoreCandidate && (
        <div className="fixed inset-0 z-50 bg-[color:var(--ink)]/40 flex items-center justify-center px-6">
          <div className="bg-[color:var(--bone)] max-w-md w-full p-8 border border-[color:var(--ink)]/15">
            <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Rascunho encontrado</div>
            <h2 className="mt-3 font-display text-3xl leading-tight">Encontramos um rascunho salvo da sua Aura Memory.</h2>
            <p className="mt-3 text-sm text-[color:var(--stone)]">
              Última edição: {new Date(restoreCandidate.updatedAt).toLocaleString("pt-BR")}.
            </p>
            <div className="mt-6 flex flex-col gap-2">
              <button onClick={() => applyDraft(restoreCandidate)} className="bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase">
                Continuar de onde parei
              </button>
              <button onClick={dismissDraft} className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100 py-2">
                Começar novamente
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-xl">
        <div className="flex items-center justify-between">
          <Link to="/memories" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">← Sair</Link>
          <span className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">
            {saveStatus === "saving" && "Salvando…"}
            {saveStatus === "saved" && "✓ Salvo automaticamente"}
            {saveStatus === "offline" && "Offline — salvo localmente"}
          </span>
        </div>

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

              <div className="mt-10">
                <label className="text-xs tracking-editorial uppercase">Mensagem surpresa (opcional)</label>
                <p className="mt-2 text-xs text-[color:var(--stone)]">Fica escondida atrás de um botão “descobrir”. Se ficar vazia, não aparece.</p>
                <textarea value={surpriseMessage} onChange={(e) => setSurpriseMessage(e.target.value)} maxLength={800} rows={4} className="mt-3 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)] resize-none" />
              </div>

              <div className="mt-8">
                <label className="text-xs tracking-editorial uppercase">Frase final (opcional)</label>
                <input value={finalMessage} onChange={(e) => setFinalMessage(e.target.value)} maxLength={400} placeholder="E essa é só uma das nossas memórias." className="mt-3 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h2 className="font-display text-4xl">Fotos.</h2>
              <p className="mt-3 text-sm text-[color:var(--stone)]">Até 5 fotos. A primeira será a capa. JPG, PNG ou WEBP. As fotos ficam salvas automaticamente.</p>
              <div className="mt-6 grid grid-cols-5 gap-2">
                {photos.map((p, i) => (
                  <div key={p.id} className="relative aspect-square border border-[color:var(--ink)]/15 bg-[color:var(--ink)]/5 overflow-hidden">
                    {!p.failed ? (
                      <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[9px] tracking-editorial uppercase text-red-600 p-2 text-center">Falha</div>
                    )}
                    {p.uploading && (
                      <div className="absolute inset-0 bg-[color:var(--bone)]/60 flex items-center justify-center text-[9px] tracking-editorial uppercase">enviando…</div>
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

              {photos.length > 0 && (
                <div className="mt-8 space-y-3">
                  <p className="text-xs tracking-editorial uppercase">Legendas (opcional)</p>
                  {photos.map((p, i) => (
                    <div key={p.id} className="flex items-center gap-3">
                      <img src={p.url} alt="" className="w-12 h-12 object-cover shrink-0 border border-[color:var(--ink)]/10" />
                      <input
                        value={captions[i] ?? ""}
                        onChange={(e) => setCaptions((c) => { const n = [...c]; n[i] = e.target.value; return n; })}
                        maxLength={200}
                        placeholder={`Momento ${String(i + 1).padStart(2, "0")}`}
                        className="min-w-0 flex-1 border border-[color:var(--ink)]/20 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[color:var(--ink)]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {step === 4 && (
            <div>
              <h2 className="font-display text-4xl">Música.</h2>
              <p className="mt-3 text-sm text-[color:var(--stone)]">Cole o link de qualquer plataforma (Spotify, YouTube, Deezer, Apple Music...). Opcional.</p>
              <input value={spotifyUrl} onChange={(e) => setSpotifyUrl(e.target.value)} placeholder="https://..." className="mt-6 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
              {showMusicInvalid && <p className="mt-3 text-xs text-red-600">Insira um link válido de música.</p>}
              {spotifyUrl.trim().length > 0 && (
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="text-xs tracking-editorial uppercase">Nome da música</label>
                    <input value={musicTitle} onChange={(e) => setMusicTitle(e.target.value)} maxLength={120} className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
                  </div>
                  <div>
                    <label className="text-xs tracking-editorial uppercase">Artista</label>
                    <input value={musicArtist} onChange={(e) => setMusicArtist(e.target.value)} maxLength={120} className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
                  </div>
                </div>
              )}
              {musicInfo && (
                <div className="mt-6">
                  {musicInfo.embedUrl && !musicEmbedFailed ? (
                    <iframe key={musicInfo.embedUrl} src={musicInfo.embedUrl} width="100%" height="152" allow="encrypted-media; autoplay; clipboard-write; picture-in-picture" loading="lazy" className="border-0 rounded" onError={() => setMusicEmbedFailed(true)} />
                  ) : (
                    <div className="border border-[color:var(--ink)]/15 p-5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">Música adicionada</div>
                        <div className="mt-1 font-display text-lg truncate">{musicInfo.platform ?? "Link externo"}</div>
                        <a href={musicInfo.url} target="_blank" rel="noreferrer" className="mt-1 inline-block text-xs underline opacity-80 hover:opacity-100 break-all">Abrir música ↗</a>
                      </div>
                      <button onClick={() => setSpotifyUrl("")} className="text-[10px] tracking-editorial uppercase opacity-60 hover:opacity-100 shrink-0">Remover</button>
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
                {photos[0] && <img src={photos[0].url} alt="" className="w-full aspect-[4/5] object-cover" />}
                <div className="p-6">
                  <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">Para</div>
                  <div className="font-display text-3xl mt-1">{recipientName}</div>
                  <h3 className="mt-4 font-display text-xl italic">{memoryTitle}</h3>
                  <p className="mt-4 text-sm whitespace-pre-wrap leading-relaxed">{message}</p>
                  {photos.length > 1 && (
                    <div className="mt-4 grid grid-cols-4 gap-1">
                      {photos.slice(1).map((p) => (
                        <img key={p.id} src={p.url} alt="" className="aspect-square object-cover" />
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
          <button disabled={step === 1} onClick={() => setStep(step - 1)} className="text-xs tracking-editorial uppercase opacity-60 disabled:opacity-20">← Voltar</button>
          {step < 5 ? (
            <button disabled={!canNext} onClick={() => setStep(step + 1)} className="bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase disabled:opacity-30">Continuar →</button>
          ) : (
            <button disabled={submitting || !orderId} onClick={onFinish} className="bg-[color:var(--ink)] text-[color:var(--bone)] px-6 py-3 text-xs tracking-editorial uppercase disabled:opacity-30">
              {submitting ? "Criando..." : "Finalizar memória"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
