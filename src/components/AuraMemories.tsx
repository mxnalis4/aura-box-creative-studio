export function AuraMemories() {
  return (
    <section id="memories" className="bg-[color:var(--bone)] py-24 md:py-40 overflow-hidden">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 grid md:grid-cols-12 gap-12 md:gap-16 items-center">
        {/* Texto */}
        <div className="md:col-span-6 md:order-1 order-2">
          <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">
            — Aura Memories
          </div>
          <h2 className="mt-6 font-display text-5xl md:text-6xl lg:text-7xl leading-[0.95] text-balance">
            Seu presente pode guardar
            <span className="italic font-light"> muito mais </span>
            do que objetos.
          </h2>
          <p className="mt-8 text-[color:var(--stone)] text-lg leading-relaxed max-w-lg font-light">
            Cada Aura Box acompanha um QR Code exclusivo que leva a uma página criada por você.
            Adicione fotos, uma mensagem especial e uma música que marque esse momento.
          </p>
          <p className="mt-4 text-[color:var(--stone)] text-lg leading-relaxed max-w-lg font-light italic">
            Uma lembrança que poderá ser revisitada sempre que a saudade bater.
          </p>

          {/* Fluxo */}
          <div className="mt-12 flex items-center gap-4 text-xs tracking-editorial uppercase text-[color:var(--ink)]">
            <span className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[color:var(--ink)]" />
              Aura Box
            </span>
            <span className="h-px w-8 bg-[color:var(--ink)]/40" />
            <span className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[color:var(--ink)]" />
              QR Code
            </span>
            <span className="h-px w-8 bg-[color:var(--ink)]/40" />
            <span className="flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[color:var(--ink)]" />
              Memória Digital
            </span>
          </div>
        </div>

        {/* Mockup celular */}
        <div className="md:col-span-6 md:order-2 order-1 flex justify-center">
          <div className="relative">
            {/* Phone frame */}
            <div className="relative w-[280px] md:w-[320px] aspect-[9/19] bg-[color:var(--ink)] rounded-[3rem] p-3 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.35)]">
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-[color:var(--ink)] rounded-b-2xl z-10" />
              <div className="relative w-full h-full bg-[color:var(--bone)] rounded-[2.3rem] overflow-hidden flex flex-col">
                {/* Cover photo */}
                <div className="relative h-[45%] bg-gradient-to-br from-[color:var(--stone)]/30 via-[color:var(--bone)] to-[color:var(--stone)]/20">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.05),transparent_70%)]" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <div className="text-[9px] tracking-editorial uppercase text-[color:var(--stone)]">
                      Para
                    </div>
                    <div className="font-display text-2xl text-[color:var(--ink)] mt-1">
                      Maria
                    </div>
                  </div>
                </div>
                {/* Content */}
                <div className="flex-1 px-6 py-5 flex flex-col">
                  <p className="font-display italic text-[13px] leading-relaxed text-[color:var(--ink)]">
                    "Esta memória foi criada especialmente para você..."
                  </p>
                  {/* Photo strip */}
                  <div className="mt-4 flex gap-1.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className="flex-1 aspect-square rounded-sm bg-[color:var(--stone)]/20"
                      />
                    ))}
                  </div>
                  {/* Spotify-like player */}
                  <div className="mt-auto border border-[color:var(--ink)]/10 rounded-lg p-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-[color:var(--ink)] flex items-center justify-center">
                      <div className="w-0 h-0 border-l-[6px] border-l-[color:var(--bone)] border-y-[4px] border-y-transparent ml-0.5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[10px] font-medium text-[color:var(--ink)] truncate">
                        Nossa música
                      </div>
                      <div className="h-0.5 bg-[color:var(--ink)]/10 mt-1.5 rounded-full overflow-hidden">
                        <div className="h-full w-1/3 bg-[color:var(--ink)]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* QR Code floating */}
            <div className="absolute -left-8 md:-left-16 top-1/3 w-20 h-20 md:w-24 md:h-24 bg-[color:var(--bone)] border border-[color:var(--ink)]/15 p-2 shadow-xl rotate-[-8deg]">
              <div
                className="w-full h-full"
                style={{
                  backgroundImage:
                    "repeating-conic-gradient(var(--ink) 0% 25%, var(--bone) 0% 50%)",
                  backgroundSize: "10px 10px",
                }}
              />
              <div className="text-[7px] tracking-editorial uppercase text-[color:var(--stone)] text-center mt-1">
                Scan
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
