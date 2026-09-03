import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MusicInfo } from "@/lib/music-url";
import vinylImg from "@/assets/aura-vinyl-clean.png";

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
          {/* disco de vinil com a foto como rótulo + agulha */}
          <button
            type="button"
            onClick={() => {
              setSpinning((s) => !s);
              if (!open) setOpen(true);
            }}
            aria-label={spinning ? "Pausar" : "Tocar"}
            className="relative h-16 w-16 shrink-0"
          >
            <motion.div
              animate={{ rotate: spinning ? 360 : 0 }}
              transition={
                spinning
                  ? { duration: 3.4, repeat: Infinity, ease: "linear" }
                  : { duration: 0.6, ease: EASE }
              }
              className="absolute inset-1 rounded-full shadow-[0_6px_16px_-8px_rgba(0,0,0,0.6)]"
              style={{
                background:
                  "repeating-radial-gradient(circle at center, #1c1a19 0px, #1c1a19 2px, #2b2827 2px, #2b2827 4px)",
              }}
            >
              <div className="absolute left-1/2 top-1/2 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-[color:var(--bone)]">
                {cover ? (
                  <img
                    src={cover}
                    alt=""
                    className="h-full w-full object-cover object-center"
                    draggable={false}
                  />
                ) : (
                  <img src={vinylImg} alt="" className="h-full w-full object-cover" draggable={false} />
                )}
              </div>
              <span className="absolute left-1/2 top-1/2 h-[6%] w-[6%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--bone)]" />
            </motion.div>

            {/* agulha / braço */}
            <motion.svg
              viewBox="0 0 34 34"
              className="pointer-events-none absolute -right-1 -top-1 h-[34px] w-[34px] text-[color:var(--ink)]"
              style={{ transformOrigin: "88% 12%" }}
              animate={{ rotate: spinning ? -4 : -32 }}
              transition={{ duration: 0.5, ease: [0.4, 1.4, 0.6, 1] }}
              aria-hidden
            >
              <circle cx="30" cy="4" r="3" fill="currentColor" />
              <path d="M30 4 L14 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="13.4" cy="24.6" r="1.9" fill="currentColor" />
            </motion.svg>
          </button>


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
