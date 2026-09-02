import { createFileRoute, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AnimatePresence, motion } from "framer-motion";
import { getMemoryBySlug, incrementMemoryView } from "@/lib/memories.functions";
import { getMusicInfo } from "@/lib/music-url";
import { PhotoCarousel } from "@/components/memory/PhotoCarousel";
import { ScratchReveal } from "@/components/memory/ScratchReveal";

import { MusicCapsule } from "@/components/memory/MusicCapsule";
import { Ambient } from "@/components/memory/Ambient";
import logoAsset from "@/assets/aura-logo.png.asset.json";
import vinylAsset from "@/assets/aura-vinyl.png.asset.json";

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
    const desc = "Uma Aura Memory criada com a Aura Box.";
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
        <h1 className="font-display text-5xl">Memory não encontrada</h1>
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
  const [unlocking, setUnlocking] = useState(false);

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
            exit={{ opacity: 0, scale: 1.04, filter: "blur(8px)" }}
            transition={{ duration: 0.7, ease: EASE }}
            className="relative z-10 flex min-h-[100svh] flex-col items-center justify-center px-6 text-center"
          >
            {memory.cover_photo && (
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <motion.img
                  src={memory.cover_photo}
                  alt=""
                  initial={{ scale: 1.12, opacity: 0 }}
                  animate={{ scale: 1, opacity: 0.22 }}
                  transition={{ duration: 2.2, ease: EASE }}
                  className="h-full w-full object-cover blur-[10px]"
                />
                <div className="absolute inset-0 bg-[color:var(--bone)]/55" />
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="relative flex w-full flex-col items-center"
            >
              <img
                src={logoAsset.url}
                alt="Aura Box"
                className="h-auto w-28 select-none opacity-90 sm:w-32"
                draggable={false}
              />

              <div className="mt-8 text-[10px] uppercase tracking-[0.4em] text-[color:var(--stone)]">
                — Aura Memory
              </div>

              <h1 className="mt-7 max-w-3xl text-balance font-display text-[2rem] leading-[1.08] sm:text-6xl">
                {memory.memory_title}
              </h1>

              <p className="mt-6 text-[11px] uppercase tracking-[0.35em] text-[color:var(--stone)]">
                para {memory.recipient_name}
              </p>

              <motion.button
                onClick={() => {
                  if (unlocking) return;
                  setUnlocking(true);
                  window.setTimeout(() => setOpened(true), 1100);
                }}
                whileTap={{ scale: 0.98 }}
                aria-label="Abrir memory"
                className="group mt-14 flex flex-col items-center gap-8 px-8 py-4"
              >
                <motion.span
                  animate={{ opacity: unlocking ? 0.35 : [0.7, 1, 0.7] }}
                  transition={
                    unlocking
                      ? { duration: 0.6, ease: EASE }
                      : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
                  }
                  className="border-b border-[color:var(--ink)]/40 pb-2 text-[11px] uppercase tracking-[0.35em]"
                >
                  abrir memory
                </motion.span>

                {/* entrada de chave */}
                <span className="relative block h-20 w-20">
                  <motion.span
                    className="absolute inset-0 rounded-full border border-[color:var(--ink)]/15"
                    animate={
                      unlocking
                        ? { scale: [1, 1.6], opacity: [0.5, 0] }
                        : { scale: [1, 1.12, 1], opacity: [0.35, 0, 0.35] }
                    }
                    transition={{
                      duration: unlocking ? 1.1 : 4,
                      repeat: unlocking ? 0 : Infinity,
                      ease: "easeOut",
                    }}
                  />
                  <motion.svg
                    viewBox="0 0 48 48"
                    className="absolute inset-0 h-full w-full"
                    animate={unlocking ? { rotate: 90, scale: 1.06 } : { rotate: 0, scale: 1 }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <circle
                      cx="24"
                      cy="24"
                      r="21"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.25"
                      strokeWidth="1"
                    />
                    <path
                      d="M24 15a5 5 0 0 1 2.6 9.27L28.6 33h-9.2l2-8.73A5 5 0 0 1 24 15z"
                      fill="currentColor"
                      fillOpacity="0.9"
                    />
                  </motion.svg>
                </span>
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
                  <p className="text-[11px] uppercase tracking-[0.4em] text-[color:var(--stone)]">
                    descobrir
                  </p>
                  <ScratchReveal message={surprise} />
                </Reveal>
              </section>
            )}


            <section className="mx-auto mt-36 max-w-xl px-6 text-center">
              <Reveal>
                <p className="text-balance font-display text-2xl italic leading-relaxed">
                  {finalMessage || "E essa é só uma das nossas memories."}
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
