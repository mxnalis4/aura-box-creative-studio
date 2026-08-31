import { useCallback, useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

type Props = {
  photos: string[];
  captions?: string[];
};

const AUTOPLAY_MS = 3600;
const EASE = [0.22, 1, 0.36, 1] as const;

/** Rotação estável e sutil por índice — parece fotografia largada sobre a mesa. */
function tiltFor(i: number) {
  const seq = [-2.4, 1.8, -1.1, 2.6, -1.9, 1.2, -2.8, 2.1];
  return seq[i % seq.length];
}

function Polaroid({
  src,
  caption,
  index,
  isActive,
}: {
  src: string;
  caption?: string;
  index: number;
  isActive: boolean;
}) {
  return (
    <div
      className="flex flex-col bg-[#FBF9F6] p-3 pb-6 sm:p-4 sm:pb-8"
      style={{
        boxShadow: isActive
          ? "0 30px 60px -24px rgba(0,0,0,0.42), 0 2px 6px rgba(0,0,0,0.08)"
          : "0 14px 30px -18px rgba(0,0,0,0.32)",
      }}
    >
      <div className="relative overflow-hidden bg-[color:var(--sand)]">
        <img
          src={src}
          alt={caption || `Fotografia ${index + 1}`}
          loading={isActive ? "eager" : "lazy"}
          decoding="async"
          draggable={false}
          className="w-full aspect-[4/5] object-cover"
        />
      </div>
      <div className="flex min-h-[3.25rem] w-full items-center justify-center px-2 pt-4 sm:min-h-[4rem] sm:pt-5">
        {caption ? (
          <p className="w-full break-words text-center font-display text-[13px] italic leading-snug text-[color:var(--ink)]/75 sm:text-sm">
            {caption}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function PhotoCarousel({ photos, captions = [] }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const total = photos.length;
  const reduce = useReducedMotion();

  const go = useCallback(
    (dir: number) => setIndex((i) => (i + dir + total) % total),
    [total],
  );

  const pauseAwhile = useCallback(() => {
    setPaused(true);
    window.setTimeout(() => setPaused(false), 8000);
  }, []);

  useEffect(() => {
    if (paused || total < 2 || reduce) return;
    const t = window.setTimeout(() => go(1), AUTOPLAY_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, total, go, reduce]);

  const slides = useMemo(
    () => photos.map((url, i) => ({ url, caption: captions[i]?.trim() || "", i })),
    [photos, captions],
  );

  if (total === 0) return null;

  const offsetOf = (i: number) => {
    let d = i - index;
    if (d > total / 2) d -= total;
    if (d < -total / 2) d += total;
    return d;
  };

  return (
    <section
      className="relative select-none"
      aria-roledescription="carrossel"
      aria-label="Fotografias desta memória"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") { go(1); pauseAwhile(); }
        if (e.key === "ArrowLeft") { go(-1); pauseAwhile(); }
      }}
      tabIndex={0}
    >
      <div className="relative mx-auto h-[28rem] w-full max-w-5xl overflow-visible py-6 sm:h-[36rem]">
        {slides.map(({ url, caption, i }) => {
          const d = offsetOf(i);
          const abs = Math.abs(d);
          if (abs > 1) return null;
          const active = d === 0;

          return (
            <motion.div
              key={url + i}
              className="absolute left-1/2 top-1/2 w-[64vw] max-w-[19rem] sm:w-[22rem] sm:max-w-none"
              style={{ zIndex: 10 - abs }}
              initial={false}
              animate={{
                x: `calc(-50% + ${d * (abs > 1 ? 78 : 68)}%)`,
                y: "-50%",
                scale: active ? 1 : 0.78 - (abs - 1) * 0.08,
                rotate: active ? tiltFor(i) * 0.6 : tiltFor(i) + d * 2.5,
                opacity: abs > 1 ? 0.25 : active ? 1 : 0.6,
                filter: active ? "blur(0px)" : "blur(1.4px)",
              }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 130, damping: 20, mass: 0.9 }
              }
              drag={active ? "x" : false}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.16}
              onDragEnd={(_, info) => {
                if (Math.abs(info.offset.x) > 56 || Math.abs(info.velocity.x) > 380) {
                  go(info.offset.x < 0 ? 1 : -1);
                }
                pauseAwhile();
              }}
              onClick={() => {
                if (!active) { setIndex(i); pauseAwhile(); }
              }}
              aria-hidden={!active}
            >
              <Polaroid src={url} caption={caption} index={i} isActive={active} />
            </motion.div>
          );
        })}
      </div>

      <div className="mt-6 flex items-center justify-center gap-5 px-6">
        {total > 1 && (
          <button
            aria-label="Fotografia anterior"
            onClick={() => { go(-1); pauseAwhile(); }}
            className="h-9 w-9 text-xs opacity-40 transition-opacity hover:opacity-90"
          >
            ←
          </button>
        )}
        <span className="text-[10px] uppercase tracking-[0.3em] tabular-nums text-[color:var(--stone)]">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        {total > 1 && (
          <button
            aria-label="Próxima fotografia"
            onClick={() => { go(1); pauseAwhile(); }}
            className="h-9 w-9 text-xs opacity-40 transition-opacity hover:opacity-90"
          >
            →
          </button>
        )}
      </div>

      {total > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {photos.map((p, i) => (
            <button
              key={p + i}
              aria-label={`Ir para a fotografia ${i + 1}`}
              aria-current={i === index}
              onClick={() => { setIndex(i); pauseAwhile(); }}
              className={`h-px transition-all duration-500 ${
                i === index ? "w-8 bg-[color:var(--ink)]" : "w-3 bg-[color:var(--ink)]/25"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
