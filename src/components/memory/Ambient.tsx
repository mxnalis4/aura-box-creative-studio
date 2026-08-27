import { useMemo } from "react";
import { motion } from "framer-motion";

/** Partículas de luz extremamente sutis — ambiente, nunca decorativo. */
export function Ambient({ count = 14 }: { count?: number }) {
  const dots = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: (i * 37) % 100,
        size: 2 + ((i * 13) % 4),
        delay: (i % 7) * 1.4,
        duration: 16 + ((i * 5) % 12),
        drift: ((i % 5) - 2) * 18,
      })),
    [count],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {dots.map((d) => (
        <motion.span
          key={d.id}
          className="absolute rounded-full bg-[color:var(--ink)]/20"
          style={{ left: `${d.left}%`, width: d.size, height: d.size, bottom: -20 }}
          animate={{ y: [0, -900], x: [0, d.drift], opacity: [0, 0.5, 0] }}
          transition={{ duration: d.duration, delay: d.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}
    </div>
  );
}
