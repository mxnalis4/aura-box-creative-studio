type Box = {
  index: string;
  name: string;
  italic: string;
  traits: string[];
  ritual: string;
  copy: string;
  image: string;
  vibeVar: string;
  textOnVibe: string;
};

export function PeaceBoxFeature({ box }: { box: Box }) {
  return (
    <section
      id={box.name.toLowerCase().replace(/\s/g, "-")}
      className="relative overflow-hidden"
      style={{ backgroundColor: `var(${box.vibeVar})`, color: box.textOnVibe }}
    >
      <div className="mx-auto max-w-4xl px-6 py-24 md:py-32 flex flex-col items-center">
        {/* Eyebrow */}
        <div className="w-full flex items-center justify-between mb-12 md:mb-16 opacity-70 max-w-2xl">
          <span className="text-[10px] tracking-editorial uppercase">Aura {box.index}</span>
          <div className="h-px flex-1 mx-6 bg-current opacity-30" />
          <span className="text-[10px] tracking-editorial uppercase">{box.ritual}</span>
        </div>

        {/* Central focal block */}
        <div className="relative w-full flex flex-col items-center">
          {/* Overlapping title */}
          <div className="text-center z-20 mb-[-3rem] md:mb-[-5rem] pointer-events-none select-none">
            <h3 className="font-display text-8xl md:text-[11rem] leading-[0.85]">
              {box.name.split(" ")[0]}
              <span className="italic font-light block mt-[-0.15em] ml-12 md:ml-28">
                {box.italic}
              </span>
            </h3>
          </div>

          {/* Product image */}
          <div className="relative w-full max-w-2xl aspect-[4/5] overflow-hidden shadow-2xl">
            <img
              src={box.image}
              alt={box.name}
              className="w-full h-full object-cover"
              loading="lazy"
              width={1200}
              height={1500}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent pointer-events-none" />
          </div>

          {/* Overlapping description card */}
          <div className="relative mt-[-2rem] md:mt-[-4rem] z-30 bg-[color:var(--bone)] text-[color:var(--ink)] p-8 md:p-12 max-w-lg w-11/12 text-center shadow-xl border border-black/5">
            <div className="flex justify-center flex-wrap gap-x-6 gap-y-2 mb-6">
              {box.traits.map((t) => (
                <span
                  key={t}
                  className="text-[10px] tracking-editorial uppercase border-b border-black/15 pb-1"
                >
                  {t}
                </span>
              ))}
            </div>

            <p className="font-display italic text-lg md:text-xl leading-relaxed text-[color:var(--ink)]/85 mb-8 px-2">
              “{box.copy}”
            </p>

            <div className="flex items-center justify-center gap-3 opacity-60 mb-8">
              <div className="w-4 h-px bg-current" />
              <span className="text-[9px] tracking-editorial uppercase">
                Inclui Aura Memory exclusiva
              </span>
              <div className="w-4 h-px bg-current" />
            </div>

            <a
              href="#cta"
              className="inline-block px-10 py-4 border border-black/15 text-[10px] tracking-editorial uppercase hover:bg-[color:var(--ink)] hover:text-[color:var(--bone)] transition-colors duration-500"
            >
              Desbloquear esta aura
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
