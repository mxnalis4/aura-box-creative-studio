import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MusicInfo } from "@/lib/music-url";
import vinylAsset from "@/assets/aura-vinyl.png.asset.json";

type Props = {
  music: MusicInfo;
  title?: string | null;
  artist?: string | null;
  cover?: string | null;
  /** true no momento em que o usuário abre a memory (gesto real). */
  autoStart?: boolean;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/** Acrescenta autoplay ao embed quando a origem suporta. */
function withAutoplay(url: string) {
  try {
    const u = new URL(url);
    if (u.hostname.includes("youtube.com")) {
      u.searchParams.set("autoplay", "1");
      u.searchParams.set("playsinline", "1");
      u.searchParams.set("rel", "0");
    }
    if (u.hostname.includes("spotify.com")) u.searchParams.set("autoplay", "1");
    if (u.hostname.includes("soundcloud.com")) {
      u.searchParams.set("auto_play", "true");
      u.searchParams.set("hide_related", "true");
      u.searchParams.set("show_comments", "false");
    }
    if (u.hostname.includes("deezer.com")) u.searchParams.set("autoplay", "true");
    return u.toString();
  } catch {
    return url;
  }
}

function embedHeight(url: string) {
  if (url.includes("youtube.com")) return 152;
  if (url.includes("soundcloud.com")) return 112;
  return 152; // spotify / deezer / apple
}

export function MusicCapsule({ music, title, artist, cover, autoStart }: Props) {
  const [open, setOpen] = useState(false);
  const [spinning, setSpinning] = useState(false);
  const label = (title?.trim() || music.platform || "Trilha").trim();
  const sub = artist?.trim() || "";
  const src = useMemo(
    () => (music.embedUrl ? withAutoplay(music.embedUrl) : null),
    [music.embedUrl],
  );

  useEffect(() => {
    if (!autoStart) return;
    const t = window.setTimeout(() => {
      setSpinning(true);
      if (src) setOpen(true);
    }, 1200);
    return () => window.clearTimeout(t);
  }, [autoStart, src]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] print:hidden">
      <motion.div
        drag="x"
        dragElastic={0.12}
        dragMomentum={false}
        dragConstraints={{ left: -60, right: 60 }}
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="pointer-events-auto w-full max-w-[22rem] cursor-grab overflow-hidden rounded-[1.4rem] border border-[color:var(--ink)]/10 bg-[color:var(--bone)]/92 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.5)] backdrop-blur-md active:cursor-grabbing"
      >
        <div className="flex items-center gap-3 px-3 py-2.5">
          {/* disco de vinil — gira enquanto toca */}
          <button
            type="button"
            onClick={() => {
              setSpinning((s) => !s);
              if (!open) setOpen(true);
            }}
            aria-label={spinning ? "Pausar o giro do disco" : "Tocar"}
            className="relative h-11 w-11 shrink-0"
          >
            <motion.img
              src={vinylAsset.url}
              alt=""
              animate={{ rotate: spinning ? 360 : 0 }}
              transition={
                spinning
                  ? { duration: 9, repeat: Infinity, ease: "linear" }
                  : { duration: 0.6, ease: EASE }
              }
              className="h-full w-full select-none object-contain"
              draggable={false}
            />
          </button>

          {cover && (
            <img
              src={cover}
              alt=""
              className="h-9 w-9 shrink-0 rounded-[3px] object-cover"
              draggable={false}
            />
          )}

          <div className="min-w-0 flex-1 text-left">
            <div className="truncate font-display text-[15px] leading-tight">{label}</div>
            <div className="truncate text-[9px] uppercase tracking-[0.28em] text-[color:var(--stone)]">
              {sub || "trilha desta memory"}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-label={open ? "Recolher player" : "Expandir player"}
            className="shrink-0 px-1.5 text-[10px] uppercase tracking-[0.2em] text-[color:var(--stone)] transition-opacity hover:opacity-70"
          >
            {open ? "−" : "+"}
          </button>
        </div>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="overflow-hidden px-3 pb-3"
            >
              {src ? (
                <iframe
                  title={`Tocar ${label}`}
                  src={src}
                  height={embedHeight(src)}
                  allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"
                  loading="lazy"
                  className="w-full rounded-xl border-0"
                />
              ) : (
                <a
                  href={music.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-center rounded-full border border-[color:var(--ink)]/25 px-4 py-2.5 text-[10px] uppercase tracking-[0.28em] transition-colors duration-300 hover:bg-[color:var(--ink)] hover:text-[color:var(--bone)]"
                >
                  ouvir {music.platform ? `no ${music.platform}` : "a trilha"}
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
