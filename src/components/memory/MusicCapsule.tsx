import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MusicInfo } from "@/lib/music-url";

type Props = {
  music: MusicInfo;
  title?: string | null;
  artist?: string | null;
  cover?: string | null;
  /** true no momento em que o usuário abre a memória (gesto real). */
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
  if (url.includes("youtube.com")) return 158;
  if (url.includes("soundcloud.com")) return 120;
  return 152; // spotify / deezer / apple
}

export function MusicCapsule({ music, title, artist, cover, autoStart }: Props) {
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState(false);
  const label = (title?.trim() || music.platform || "Música").trim();
  const sub = artist?.trim() || "";
  const src = useMemo(
    () => (music.embedUrl ? withAutoplay(music.embedUrl) : null),
    [music.embedUrl],
  );

  // Ao abrir a memória, o player se apresenta sozinho (uma única vez)
  // — o embed oficial fica visível para o toque de play do usuário.
  useEffect(() => {
    if (!autoStart) return;
    const t = window.setTimeout(() => {
      if (src) setOpen(true);
      setHint(true);
    }, 1100);
    return () => window.clearTimeout(t);
  }, [autoStart, src]);

  useEffect(() => {
    if (!hint) return;
    const t = window.setTimeout(() => setHint(false), 6000);
    return () => window.clearTimeout(t);
  }, [hint]);

  const active = open && !!src;

  return (
    <div
      className="fixed right-4 z-50 print:hidden sm:right-8"
      style={{ top: "calc(env(safe-area-inset-top, 0px) + 1.15rem)" }}
    >
      <div className="flex justify-end">
        <AnimatePresence mode="wait" initial={false}>
          {!open ? (
            <motion.button
              key="capsule"
              onClick={() => setOpen(true)}
              aria-label={`Ouvir a música: ${label}`}
              initial={{ opacity: 0, y: -16, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="relative flex max-w-[62vw] items-center gap-2.5 rounded-full bg-[color:var(--ink)] px-4 py-2.5 text-[color:var(--bone)] shadow-[0_14px_36px_-12px_rgba(0,0,0,0.6)]"
            >
              <motion.span
                className="pointer-events-none absolute inset-0 rounded-full border border-[color:var(--ink)]/40"
                animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut" }}
              />
              <span className="flex h-4 items-end gap-[2px]" aria-hidden>
                {[0, 1, 2, 3].map((i) => (
                  <motion.span
                    key={i}
                    className="w-[2px] rounded-full bg-[color:var(--bone)]"
                    animate={{ height: [4, 13, 6, 11, 4] }}
                    transition={{ duration: 1.4, delay: i * 0.12, repeat: Infinity }}
                  />
                ))}
              </span>
              <span className="min-w-0 truncate text-[10px] uppercase tracking-[0.22em]">
                {label}
              </span>
            </motion.button>
          ) : (
            <motion.div
              key="card"
              initial={{ opacity: 0, y: -10, x: 18, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 18, scale: 0.95 }}
              transition={{ duration: 0.42, ease: EASE }}
              className="relative w-[min(21rem,88vw)] origin-top-right rounded-2xl border border-[color:var(--ink)]/12 bg-[color:var(--bone)]/96 p-4 shadow-[0_22px_60px_-24px_rgba(0,0,0,0.6)] backdrop-blur-md"
            >
              {/* disco de vinil girando — canto superior direito */}
              <motion.div
                className="absolute right-3 top-3 h-9 w-9 rounded-full bg-[color:var(--ink)] shadow-[0_6px_18px_-6px_rgba(0,0,0,0.45)]"
                animate={{ rotate: 360 }}
                transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                aria-hidden
              >
                <span className="absolute inset-[2px] rounded-full border border-[color:var(--bone)]/12" />
                <span className="absolute inset-[5px] rounded-full border border-[color:var(--bone)]/8" />
                <span className="absolute left-1/2 top-1/2 h-[10px] w-[10px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[color:var(--bone)]/25 bg-[color:var(--bone)]/90" />
                <span className="absolute left-1/2 top-1/2 h-[3px] w-[3px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[color:var(--ink)]" />
              </motion.div>

              <button
                onClick={() => setOpen(false)}
                aria-label="Recolher player"
                className="absolute right-[3.25rem] top-3 px-1 text-xs opacity-50 transition-opacity hover:opacity-100"
              >
                ×
              </button>

              <div className="flex items-start gap-3 pr-14">
                {/* capa quadrada e estática */}
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-[color:var(--ink)]/5">
                  {cover ? (
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-[color:var(--stone)]">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                        <path d="M9 18V5l12-2v13" />
                        <circle cx="6" cy="18" r="3" />
                        <circle cx="18" cy="16" r="3" />
                      </svg>
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1 pt-0.5 text-left">
                  <div className="truncate font-display text-base leading-tight">{label}</div>
                  {sub ? (
                    <div className="truncate text-[11px] text-[color:var(--stone)]">{sub}</div>
                  ) : (
                    <div className="text-[10px] uppercase tracking-[0.2em] text-[color:var(--stone)]">
                      trilha desta memória
                    </div>
                  )}
                </div>
              </div>

              {src ? (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  transition={{ duration: 0.45, ease: EASE }}
                  className="mt-3 overflow-hidden rounded-xl"
                >
                  <iframe
                    title={`Tocar ${label}`}
                    src={src}
                    height={embedHeight(src)}
                    allow="autoplay; encrypted-media; clipboard-write; picture-in-picture"
                    loading="lazy"
                    className="w-full rounded-xl border-0"
                  />
                </motion.div>
              ) : (
                <a
                  href={music.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="mt-4 flex items-center justify-center rounded-full border border-[color:var(--ink)]/25 px-4 py-3 text-[10px] uppercase tracking-[0.28em] transition-colors duration-300 hover:bg-[color:var(--ink)] hover:text-[color:var(--bone)]"
                >
                  ouvir {music.platform ? `no ${music.platform}` : "a música"}
                </a>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {hint && active && (
          <motion.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mt-2 text-right text-[9px] uppercase tracking-[0.28em] text-[color:var(--stone)]"
          >
            toque no play ♫
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
