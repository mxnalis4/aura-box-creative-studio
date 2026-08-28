import { useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

/** Corações minúsculos e discretos — atmosfera, nunca decoração. */
export function Ambient({ count = 12, intensity = 1 }: { count?: number; intensity?: number }) {
  const reduce = useReducedMotion();

  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: (i * 41 + 7) % 96,
        size: 8 + ((i * 7) % 7),
        delay: (i % 9) * 2.1,
        duration: 22 + ((i * 5) % 14),
        drift: ((i % 5) - 2) * 22,
        rotate: ((i % 3) - 1) * 12,
        opacity: 0.1 + ((i % 4) * 0.045),
      })),
    [count],
  );

  if (reduce) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      {hearts.map((h) => (
        <motion.svg
          key={h.id}
          viewBox="0 0 24 24"
          className="absolute text-[color:var(--stone)]"
          style={{ left: `${h.left}%`, width: h.size, height: h.size, bottom: -24 }}
          animate={{
            y: [0, -1000],
            x: [0, h.drift, -h.drift * 0.6, 0],
            rotate: [0, h.rotate, -h.rotate],
            opacity: [0, h.opacity * intensity, h.opacity * intensity, 0],
            scale: [0.9, 1, 0.95],
          }}
          transition={{
            duration: h.duration / Math.max(intensity, 0.5),
            delay: h.delay,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <path
            fill="currentColor"
            d="M12 21s-7.5-4.7-9.5-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.5 12c-2 4.3-9.5 9-9.5 9Z"
          />
        </motion.svg>
      ))}
    </div>
  );
}
