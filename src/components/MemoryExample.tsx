export function MemoryExample() {
  return (
    <section className="bg-[color:var(--bone)] py-24 md:py-40 border-t border-[color:var(--ink)]/10">
      <div className="mx-auto max-w-[1400px] px-6 md:px-12">
        <div className="text-center mb-20">
          <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Uma memória criada por alguém</div>
          <h2 className="mt-6 font-display text-5xl md:text-6xl leading-[0.95]">
            Veja como uma
            <span className="italic"> memória </span>
            se forma.
          </h2>
        </div>

        <div className="grid md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7">
            <div className="bg-white p-10 md:p-16 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.15)]">
              <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)] mb-6">— Mensagem</div>
              <blockquote className="font-display italic text-2xl md:text-3xl leading-relaxed text-[color:var(--ink)]">
                "Pai,
                <br /><br />
                obrigado por me ensinar que presença vale mais do que qualquer presente.
                <br /><br />
                Esta caixa é apenas um lembrete de tudo que você já me deu."
              </blockquote>

              <div className="mt-12 grid grid-cols-5 gap-2">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="aspect-square bg-[color:var(--sand)]/60" />
                ))}
              </div>

              <div className="mt-8 flex items-center gap-4 border-t border-[color:var(--ink)]/10 pt-6">
                <div className="w-10 h-10 rounded-full bg-[color:var(--ink)] flex items-center justify-center">
                  <div className="w-0 h-0 border-l-[8px] border-l-[color:var(--bone)] border-y-[5px] border-y-transparent ml-1" />
                </div>
                <div className="flex-1">
                  <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Música favorita</div>
                  <div className="h-px bg-[color:var(--ink)]/15 mt-3" />
                </div>
              </div>
            </div>
          </div>

          <div className="md:col-span-5 space-y-8">
            <div className="aspect-square bg-white p-6 max-w-[260px] mx-auto shadow-xl">
              <div
                className="w-full h-full"
                style={{
                  backgroundImage: "repeating-conic-gradient(var(--ink) 0% 25%, var(--bone) 0% 50%)",
                  backgroundSize: "16px 16px",
                }}
              />
            </div>
            <div className="text-center">
              <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">— QR exclusivo</div>
              <p className="mt-4 font-display italic text-xl text-[color:var(--ink)] max-w-xs mx-auto">
                Dentro da sua Aura Box. Para sempre.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
