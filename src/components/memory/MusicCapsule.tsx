import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { MusicInfo } from "@/lib/music-url";

type Props = {
  music: MusicInfo;
  title?: string | null;
  artist?: string | null;
  cover?: string | null;
};

export function MusicCapsule({ music, title, artist, cover }: Props) {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const label = (title?.trim() || music.platform || "Música").trim();

  return (
    <div className="fixed inset-x-0 bottom-5 z-40 flex justify-center px-4 print:hidden">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            key="capsule"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-w-full items-center gap-3 rounded-full border border-[color:var(--ink)]/12 bg-[color:var(--bone)]/90 px-5 py-3 shadow-[0_10px_40px_-16px_rgba(0,0,0,0.5)] backdrop-blur-md"
          >
            <span className="text-xs opacity-60">♫</span>
            <span className="min-w-0 truncate text-xs tracking-[0.12em] uppercase">{label}</span>
            <span className="text-[10px] opacity-50">▶</span>
          </motion.button>
        ) : (
          <motion.div
            key="card"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-md rounded-2xl border border-[color:var(--ink)]/12 bg-[color:var(--bone)]/95 p-5 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.55)] backdrop-blur-md"
          >
            <div className="flex items-center gap-4">
              {cover && (
                <img src={cover} alt="" className="h-14 w-14 shrink-0 rounded-md object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-lg leading-tight">{label}</div>
                <div className="truncate text-xs text-[color:var(--stone)]">
                  {artist?.trim() || music.platform || "Trilha desta memória"}
                </div>
              </div>
              {playing && (
                <div className="flex items-end gap-0.5" aria-hidden>
                  {[0, 1, 2, 3].map((i) => (
                    <motion.span
                      key={i}
                      className="w-0.5 bg-[color:var(--ink)]"
                      animate={{ height: [4, 14, 6, 12, 4] }}
                      transition={{ duration: 1.1, delay: i * 0.12, repeat: Infinity }}
                    />
                  ))}
                </div>
              )}
              <button
                onClick={() => setOpen(false)}
                aria-label="Recolher player"
                className="shrink-0 text-xs opacity-50 hover:opacity-100"
              >
                ×
              </button>
            </div>

            <div className="mt-4">
              {music.embedUrl ? (
                <iframe
                  title="Player"
                  src={music.embedUrl}
                  width="100%"
                  height="80"
                  allow="encrypted-media; autoplay; clipboard-write; picture-in-picture"
                  loading="lazy"
                  onLoad={() => setPlaying(true)}
                  className="rounded-lg border-0"
                />
              ) : (
                <a
                  href={music.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block w-full bg-[color:var(--ink)] px-5 py-3 text-center text-[10px] uppercase tracking-[0.3em] text-[color:var(--bone)]"
                >
                  Ouvir agora ↗
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
