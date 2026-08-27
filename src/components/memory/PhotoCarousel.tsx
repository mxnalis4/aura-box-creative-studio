import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type Props = {
  photos: string[];
  captions?: string[];
};

const AUTOPLAY_MS = 3800;

export function PhotoCarousel({ photos, captions = [] }: Props) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);
  const total = photos.length;

  const go = useCallback(
    (dir: number) => setIndex((i) => (i + dir + total) % total),
    [total],
  );

  useEffect(() => {
    if (paused || total < 2) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, paused, total, go]);

  if (total === 0) return null;

  const prev = photos[(index - 1 + total) % total];
  const next = photos[(index + 1) % total];
  const caption = captions[index]?.trim();

  const pauseAwhile = () => {
    setPaused(true);
    setTimeout(() => setPaused(false), 9000);
  };

  return (
    <section
      className="relative select-none"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0].clientX;
        pauseAwhile();
      }}
      onTouchEnd={(e) => {
        if (touchStart.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStart.current;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
        touchStart.current = null;
      }}
    >
      <div className="relative flex items-center justify-center gap-3 px-2 sm:gap-6">
        {total > 1 && (
          <button
            aria-label="Foto anterior"
            onClick={() => { go(-1); pauseAwhile(); }}
            className="hidden sm:block w-[14%] shrink-0 opacity-30 hover:opacity-60 transition-opacity duration-300"
          >
            <img src={prev} alt="" className="w-full aspect-[3/4] object-cover" />
          </button>
        )}

        <div className="relative w-full max-w-[26rem] sm:max-w-[30rem] overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.img
              key={photos[index]}
              src={photos[index]}
              alt={caption || `Memória ${index + 1}`}
              initial={{ opacity: 0, scale: 1.06, x: 24 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 1.02, x: -24 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="w-full aspect-[3/4] object-cover"
            />
          </AnimatePresence>
        </div>

        {total > 1 && (
          <button
            aria-label="Próxima foto"
            onClick={() => { go(1); pauseAwhile(); }}
            className="hidden sm:block w-[14%] shrink-0 opacity-30 hover:opacity-60 transition-opacity duration-300"
          >
            <img src={next} alt="" className="w-full aspect-[3/4] object-cover" />
          </button>
        )}
      </div>

      <div className="mt-6 flex items-center justify-center gap-4 px-6">
        <span className="text-[10px] tracking-[0.3em] uppercase text-[color:var(--stone)] tabular-nums">
          {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
        </span>
        {total > 1 && (
          <div className="flex items-center gap-1.5">
            {photos.map((p, i) => (
              <button
                key={p}
                aria-label={`Ir para a foto ${i + 1}`}
                onClick={() => { setIndex(i); pauseAwhile(); }}
                className={`h-px transition-all duration-300 ${
                  i === index ? "w-8 bg-[color:var(--ink)]" : "w-4 bg-[color:var(--ink)]/25"
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {caption && (
        <AnimatePresence mode="wait">
          <motion.p
            key={caption}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-4 px-8 text-center font-display italic text-base text-[color:var(--stone)]"
          >
            {caption}
          </motion.p>
        </AnimatePresence>
      )}
    </section>
  );
}
