import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { getMemoryBySlug, incrementMemoryView } from "@/lib/memories.functions";
import { getMusicInfo } from "@/lib/music-url";

export const Route = createFileRoute("/m/$slug")({
  loader: async ({ params }) => {
    const memory = await getMemoryBySlug({ data: { slug: params.slug } });
    if (!memory) throw notFound();
    return { memory };
  },
  head: ({ loaderData }) => {
    const m = loaderData?.memory;
    if (!m) return { meta: [{ title: "Aura Memory" }] };
    const title = `${m.memory_title} — para ${m.recipient_name}`;
    const desc = "Uma memória criada com a Aura Box.";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        ...(m.cover_photo ? [{ property: "og:image", content: m.cover_photo }] : []),
      ],
    };
  },
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center text-sm">{error.message}</div>
  ),
  notFoundComponent: () => (
    <div className="min-h-screen flex items-center justify-center px-6 text-center">
      <div>
        <h1 className="font-display text-5xl">Memória não encontrada</h1>
        <p className="mt-4 text-sm text-[color:var(--stone)]">Verifique o link ou QR Code.</p>
      </div>
    </div>
  ),
  component: MemoryPage,
});

function MemoryPage() {
  const { memory } = Route.useLoaderData();
  const [opened, setOpened] = useState(false);
  const [embedFailed, setEmbedFailed] = useState(false);
  const gallery = (memory.gallery_photos as string[]) ?? [];
  const music = memory.spotify_url ? getMusicInfo(memory.spotify_url) : null;
  const trackView = useServerFn(incrementMemoryView);

  useEffect(() => {
    const key = `viewed-${memory.slug}`;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    trackView({ data: { slug: memory.slug } }).catch(() => {});
  }, [memory.slug, trackView]);

  if (!opened) {
    return (
      <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] flex flex-col items-center justify-center px-6 text-center">
        {memory.cover_photo && (
          <div className="w-full max-w-sm aspect-[4/5] overflow-hidden">
            <img src={memory.cover_photo} alt="" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="mt-8 text-xs tracking-editorial uppercase text-[color:var(--stone)]">Para</div>
        <h1 className="mt-2 font-display text-5xl md:text-7xl leading-none">{memory.recipient_name}</h1>
        <p className="mt-6 max-w-xs text-sm text-[color:var(--stone)] italic">
          Esta memória foi criada especialmente para você.
        </p>
        <button
          onClick={() => setOpened(true)}
          className="mt-10 bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-xs tracking-editorial uppercase hover:opacity-90"
        >
          Abrir memória
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)]">
      <div className="mx-auto max-w-xl px-6 py-16">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Aura Memory</div>
        <h1 className="mt-4 font-display text-4xl md:text-5xl leading-tight">{memory.memory_title}</h1>
        <p className="mt-2 text-sm text-[color:var(--stone)]">para {memory.recipient_name}</p>

        <p className="mt-10 text-lg leading-relaxed whitespace-pre-wrap font-display italic">
          {memory.message}
        </p>

        {gallery.length > 0 && (
          <div className="mt-12 grid grid-cols-2 gap-2">
            {gallery.map((p) => (
              <img key={p} src={p} alt="" className="w-full aspect-square object-cover" />
            ))}
          </div>
        )}

        {music && (
          <div className="mt-12">
            {music.embedUrl && !embedFailed ? (
              <iframe
                src={music.embedUrl}
                width="100%"
                height="152"
                allow="encrypted-media; autoplay; clipboard-write; picture-in-picture"
                loading="lazy"
                className="border-0 rounded"
                onError={() => setEmbedFailed(true)}
              />
            ) : (
              <div className="border border-[color:var(--ink)]/15 p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">
                    Música especial
                  </div>
                  <div className="mt-1 font-display text-lg truncate">
                    {music.platform ?? "Link externo"}
                  </div>
                </div>
                <a
                  href={music.url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-[color:var(--ink)] text-[color:var(--bone)] px-5 py-3 text-[10px] tracking-[0.25em] uppercase hover:opacity-90 shrink-0"
                >
                  Abrir música ↗
                </a>
              </div>
            )}
          </div>
        )}

        <div className="mt-20 text-center border-t border-[color:var(--ink)]/10 pt-10">
          <p className="font-display italic text-lg text-balance">
            Alguns presentes são abertos uma vez. Algumas memórias podem ser revisitadas para sempre.
          </p>
          <p className="mt-6 text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Aura Box</p>
        </div>
      </div>
    </div>
  );
}
