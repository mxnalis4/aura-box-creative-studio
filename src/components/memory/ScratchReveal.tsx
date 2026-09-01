import { useEffect, useRef, useState } from "react";

type Props = {
  message: string;
  /** Texto discreto impresso sobre a camada raspável */
  hint?: string;
};

/** Raspadinha leve em canvas — toque e mouse, auto-revelação ~50%. */
export function ScratchReveal({ message, hint = "raspe aqui" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const drawing = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) setRevealed(true);
  }, []);

  useEffect(() => {
    if (revealed) return;
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const paint = () => {
      const { width, height } = wrap.getBoundingClientRect();
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#DCD6CE";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.font = "500 11px Manrope, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.letterSpacing = "0.3em";
      ctx.fillText(hint.toUpperCase(), width / 2, height / 2);
    };

    paint();
    const ro = new ResizeObserver(paint);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [revealed, hint]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(clientX - rect.left, clientY - rect.top, 22, 0, Math.PI * 2);
    ctx.fill();
  };

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let clear = 0;
    const step = 40; // amostragem esparsa (4 bytes * 10 px)
    let count = 0;
    for (let i = 3; i < data.length; i += step) {
      if (data[i] === 0) clear++;
      count++;
    }
    if (count && clear / count > 0.5) setRevealed(true);
  };

  if (!message) return null;

  return (
    <div className="mx-auto mt-8 w-full max-w-md">
      <div
        ref={wrapRef}
        className="relative min-h-[9rem] overflow-hidden border border-[color:var(--ink)]/15 bg-[color:var(--bone)] px-6 py-8"
      >
        <p className="whitespace-pre-wrap text-pretty text-center font-display text-lg italic leading-relaxed">
          {message}
        </p>
        {!revealed && (
          <canvas
            ref={canvasRef}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none"
            onPointerDown={(e) => {
              drawing.current = true;
              (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              drawing.current = false;
              checkProgress();
            }}
            onPointerLeave={() => {
              if (drawing.current) {
                drawing.current = false;
                checkProgress();
              }
            }}
          />
        )}
      </div>
      {!revealed && (
        <button
          onClick={() => setRevealed(true)}
          className="mx-auto mt-4 block text-[10px] uppercase tracking-[0.3em] text-[color:var(--stone)] underline-offset-4 hover:underline"
        >
          revelar mensagem
        </button>
      )}
    </div>
  );
}
