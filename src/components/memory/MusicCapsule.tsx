import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MusicInfo } from "@/lib/music-url";

type Props = {
  music: MusicInfo;
  title?: string | null;
  artist?: string | null;
  cover?: string | null;
  /** Sobe para true no momento em que o usuário abre a memória (gesto real). */
  autoStart?: boolean;
};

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
    if (u.hostname.includes("soundcloud.com")) u.searchParams.set("auto_play", "true");
    if (u.hostname.includes("deezer.com")) u.searchParams.set("autoplay", "true");
    return u.toString();
  } catch {
    return url;
  }
}

export function MusicCapsule({ music, title, artist, cover, autoStart }: Props) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const label = (title?.trim() || music.platform || "Música").trim();
  const sub = artist?.trim() || "";
  const src = useMemo(
    () => (music.embedUrl ? withAutoplay(music.embedUrl) : null),
    [music.embedUrl],
  );

  useEffect(() => {
    if (autoStart && src) setPlaying(true);
  }, [autoStart, src]);

  return (
    <div
      className="fixed right-3 z-50 print:hidden sm:right-6"
      style={{ top: "calc(env(safe-area-inset-top, 0px) + 0.85rem)" }}
    >
      {/* Reprodução interna: sem interface externa visível. */}
      {playing && src && (
        <iframe
          title="Trilha desta memória"
          src={src}
          allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"
          className="pointer-events-none absolute h-px w-px opacity-0"
          aria-hidden
          tabIndex={-1}
        />
      )}

      <div className="flex justify-end">
        <AnimatePresence mode="wait" initial={false}>
          {!open ? (
            <motion.button
              key="capsule"
              onClick={() => setOpen(true)}
              aria-label={`Música: ${label}`}
              initial={{ opacity: 0, y: -12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="flex max-w-[52vw] items-center gap-2 rounded-full border border-[color:var(--ink)]/12 bg-[color:var(--bone)]/85 px-3.5 py-2 shadow-[0_8px_28px_-14px_rgba(0,0,0,0.5)] backdrop-blur-md"
            >
              <motion.span
                className="text-[11px] opacity-70"
                animate={playing ? { scale: [1, 1.18, 1] } : { scale: 1 }}
                transition={{ duration: 1.6, repeat: playing ? Infinity : 0 }}
              >
                ♫
              </motion.span>
              <span className="min-w-0 truncate text-[10px] uppercase tracking-[0.18em]">
                {label}
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="card"
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 18, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="w-[min(20rem,86vw)] origin-top-right rounded-2xl border border-[color:var(--ink)]/12 bg-[color:var(--bone)]/95 p-4 shadow-[0_18px_50px_-22px_rgba(0,0,0,0.55)] backdrop-blur-md"
            >
              <div className="flex items-center gap-3">
                {cover && (
                  <img src={cover} alt="" className="h-12 w-12 shrink-0 rounded-md object-cover" />
                )}
                <div className="min-w-0 flex-1 text-left">
                  <div className="truncate font-display text-base leading-tight">{label}</div>
                  {sub && (
                    <div className="truncate text-[11px] text-[color:var(--stone)]">{sub}</div>
                  )}
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Recolher player"
                  className="shrink-0 px-1 text-xs opacity-50 hover:opacity-100"
                >
                  ×
                </button>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <button
                  onClick={() => setPlaying((p) => !p)}
                  aria-label={playing ? "Pausar música" : "Tocar música"}
                  disabled={!src}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[color:var(--ink)] text-[color:var(--bone)] text-xs transition-transform duration-200 hover:scale-105 disabled:opacity-30"
                >
                  {playing ? "❚❚" : "▶"}
                </button>

                <div className="flex h-6 flex-1 items-end gap-[3px]" aria-hidden>
                  {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                    <motion.span
                      key={i}
                      className="w-[2px] bg-[color:var(--ink)]/70"
                      animate={playing ? { height: [4, 16, 7, 13, 4] } : { height: 3 }}
                      transition={
                        playing
                          ? { duration: 1.2, delay: i * 0.09, repeat: Infinity }
                          : { duration: 0.3 }
                      }
                    />
                  ))}
                </div>
              </div>

              {!src && (
                <p className="mt-3 text-[10px] uppercase tracking-[0.2em] text-[color:var(--stone)]">
                  trilha desta memória
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
