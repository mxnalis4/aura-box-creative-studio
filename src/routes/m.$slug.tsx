import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { getMemoryBySlug, incrementMemoryView } from "@/lib/memories.functions";
import { getMusicInfo } from "@/lib/music-url";
import { PhotoCarousel } from "@/components/memory/PhotoCarousel";
import { MusicCapsule } from "@/components/memory/MusicCapsule";
import { Ambient } from "@/components/memory/Ambient";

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
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(m.cover_photo
          ? [
              { property: "og:image", content: m.cover_photo },
              { name: "twitter:image", content: m.cover_photo },
            ]
          : []),
      ],
    };
  },
  errorComponent: ({ error }) => (
    <div className="min-h-screen flex items-center justify-center px-6 text-center text-sm">
      {error.message}
    </div>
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

const EASE = [0.22, 1, 0.36, 1] as const;

function Reveal({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.7, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

function MemoryPage() {
  const { memory } = Route.useLoaderData();
  const [opened, setOpened] = useState(false);
  const [surpriseOpen, setSurpriseOpen] = useState(false);
  const trackView = useServerFn(incrementMemoryView);

  const gallery = (memory.gallery_photos as string[]) ?? [];
  const captions = (memory.photo_captions as string[]) ?? [];
  const music = memory.spotify_url ? getMusicInfo(memory.spotify_url) : null;
  const surprise = memory.surprise_message?.trim();
  const finalMessage = memory.final_message?.trim();

  useEffect(() => {
    const key = `viewed-${memory.slug}`;
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    trackView({ data: { slug: memory.slug } }).catch(() => {});
  }, [memory.slug, trackView]);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[color:var(--bone)] text-[color:var(--ink)]">
      <Ambient intensity={opened ? 1.4 : 1} />

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.section
            key="hero"
            exit={{ opacity: 0, scale: 1.06, filter: "blur(8px)" }}
            transition={{ duration: 0.9, ease: EASE }}
            className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-6 text-center"
          >
            {memory.cover_photo && (
              <motion.div
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 0.16, scale: 1 }}
                transition={{ duration: 2, ease: EASE }}
                className="pointer-events-none absolute inset-0"
              >
                <img src={memory.cover_photo} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-[color:var(--bone)]/55 backdrop-blur-[2px]" />
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="relative"
            >
              <div className="text-[10px] uppercase tracking-[0.4em] text-[color:var(--stone)]">
                — Aura Memory
              </div>
              <h1 className="mt-8 max-w-3xl text-balance font-display text-4xl leading-[1.05] sm:text-6xl">
                {memory.memory_title}
              </h1>
              <p className="mt-6 text-xs uppercase tracking-[0.35em] text-[color:var(--stone)]">
                para {memory.recipient_name}
              </p>
              {memory.message && (
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.35, ease: EASE }}
                  className="mx-auto mt-10 max-w-md text-pretty font-display text-base italic leading-relaxed text-[color:var(--ink)]/75 line-clamp-3"
                >
                  {memory.message}
                </motion.p>
              )}

              <motion.button
                onClick={() => setOpened(true)}
                whileTap={{ scale: 0.96 }}
                whileHover={{ letterSpacing: "0.42em" }}
                animate={{ opacity: [0.75, 1, 0.75] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
                className="mt-14 inline-flex items-center gap-3 border-b border-[color:var(--ink)]/40 pb-2 text-[11px] uppercase tracking-[0.35em]"
              >
                <span>✦</span> abrir minha memória
              </motion.button>
            </motion.div>
          </motion.section>
        ) : (
          <motion.main
            key="memory"
            initial={{ opacity: 0, y: 40, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 1.1, ease: EASE }}
            className="relative z-10 pb-40"
          >
            <section className="mx-auto max-w-2xl px-6 pt-28 text-center">
              <Reveal>
                <div className="text-[10px] uppercase tracking-[0.4em] text-[color:var(--stone)]">
                  — Aura Memory
                </div>
                <h2 className="mt-6 text-balance font-display text-3xl leading-tight sm:text-5xl">
                  {memory.memory_title}
                </h2>
                <p className="mt-4 text-xs uppercase tracking-[0.3em] text-[color:var(--stone)]">
                  para {memory.recipient_name}
                </p>
              </Reveal>

              <Reveal delay={0.1}>
                <p className="mt-12 whitespace-pre-wrap text-pretty font-display text-lg italic leading-relaxed sm:text-xl">
                  {memory.message}
                </p>
              </Reveal>
            </section>

            {gallery.length > 0 && (
              <div className="mt-24">
                <Reveal>
                  <PhotoCarousel photos={gallery} captions={captions} />
                </Reveal>
              </div>
            )}

            {surprise && (
              <section className="mx-auto mt-32 max-w-xl px-6 text-center">
                <Reveal>
                  <p className="font-display text-2xl italic">
                    tem uma coisa que ainda não te contei...
                  </p>
                  <AnimatePresence initial={false} mode="wait">
                    {!surpriseOpen ? (
                      <motion.button
                        key="btn"
                        onClick={() => setSurpriseOpen(true)}
                        exit={{ opacity: 0, scale: 0.96 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: 0.25 }}
                        className="mt-8 inline-flex items-center gap-3 border border-[color:var(--ink)]/25 px-8 py-4 text-[11px] uppercase tracking-[0.35em] transition-colors duration-300 hover:bg-[color:var(--ink)] hover:text-[color:var(--bone)]"
                      >
                        <span>♡</span> descobrir
                      </motion.button>
                    ) : (
                      <motion.div
                        key="msg"
                        initial={{ opacity: 0, y: 14, filter: "blur(8px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{ duration: 0.9, ease: EASE }}
                        className="mt-10"
                      >
                        <motion.span
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: 0.7, ease: EASE }}
                          className="mx-auto mb-8 block h-px w-24 origin-center bg-[color:var(--ink)]/30"
                        />
                        <p className="whitespace-pre-wrap text-pretty font-display text-xl italic leading-relaxed">
                          {surprise}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Reveal>
              </section>
            )}

            <section className="mx-auto mt-36 max-w-xl px-6 text-center">
              <Reveal>
                <p className="text-balance font-display text-2xl italic leading-relaxed">
                  {finalMessage || "E essa é só uma das nossas memórias."}
                </p>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="mt-20 border-t border-[color:var(--ink)]/10 pt-10">
                  <div className="text-[10px] uppercase tracking-[0.45em]">Aura Memory</div>
                  <p className="mt-3 text-xs italic text-[color:var(--stone)]">
                    feito especialmente para você.
                  </p>
                </div>
              </Reveal>
            </section>
          </motion.main>
        )}
      </AnimatePresence>

      {opened && music && (
        <MusicCapsule
          music={music}
          title={memory.music_title}
          artist={memory.music_artist}
          cover={memory.cover_photo}
          autoStart
        />
      )}
    </div>
  );
}
