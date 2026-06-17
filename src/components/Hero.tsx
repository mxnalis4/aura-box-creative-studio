import heroBox from "@/assets/hero-box-new.jpg";
import { KeyIcon } from "./AuraMark";

export function Hero() {
  return (
    <section id="top" className="relative pt-28 pb-20 md:pt-40 md:pb-32 overflow-hidden">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 grid md:grid-cols-12 gap-10 items-end">
        <div className="md:col-span-7 relative">
          <div className="flex items-center gap-3 text-xs tracking-editorial uppercase mb-8">
            <span className="h-px w-10 bg-[color:var(--ink)]" />
            <span>Aura Box — Edição Atual</span>
          </div>
          <h1 className="font-display text-[14vw] md:text-[8.5vw] leading-[0.9] tracking-tight text-balance">
            Presentes passam.
            <span className="italic font-light block">Memórias ficam.</span>
          </h1>
          <p className="mt-10 max-w-md text-[color:var(--stone)] text-base leading-relaxed whitespace-pre-line font-light">
            Cada Aura Box é cuidadosamente criada {"\n"}
            para transformar momentos em lembranças {"\n"}
            que permanecem.
          </p>
          <p className="mt-6 max-w-md text-[color:var(--stone)] text-sm leading-relaxed font-light italic">
            Objetos selecionados. Experiências pensadas nos detalhes. E uma memória digital que poderá ser revisitada para sempre.
          </p>
          <div className="mt-12 flex items-center gap-6">
            <a
              href="#boxes"
              className="group inline-flex items-center gap-3 bg-[color:var(--ink)] text-[color:var(--bone)] px-7 py-4 text-xs tracking-editorial uppercase hover:bg-[color:var(--stone)] transition-colors"
            >
              Descobrir Coleções
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </a>
            <a href="#memories" className="text-xs tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5">
              Conhecer Aura Memories
            </a>
          </div>
        </div>

        <div className="md:col-span-5 relative">
          <div className="absolute -top-10 -left-10 text-[color:var(--ink)]/80">
            <KeyIcon className="w-8 h-16 animate-key" />
          </div>
          <div className="relative aspect-[4/5] overflow-hidden">
            <img
              src={heroBox}
              alt="Caixa Aura em papel bege com lenço de papel"
              className="absolute inset-0 w-full h-full object-cover"
              width={1600}
              height={1280}
            />
          </div>
          <div className="mt-4 flex justify-between text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">
            <span>{"\n"}</span>
            <span>BRASÍLIA — BR</span>
          </div>
        </div>
      </div>

      {/* marquee */}
      <div className="mt-20 md:mt-32 border-y border-[color:var(--ink)]/20 overflow-hidden">
        <div className="flex animate-marquee whitespace-nowrap font-display italic text-[4vw] md:text-[2vw] leading-none py-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <span key={i} className="flex items-center">
              <span className="px-8">Descobrir</span><span className="inline-block w-1 h-1 rounded-full bg-current" />
              <span className="px-8">Desbloquear</span><span className="inline-block w-1 h-1 rounded-full bg-current" />
              <span className="px-8">Encantar</span><span className="inline-block w-1 h-1 rounded-full bg-current" />
              <span className="px-8">Surpreender</span><span className="inline-block w-1 h-1 rounded-full bg-current" />
              <span className="px-8">Presentear</span><span className="inline-block w-1 h-1 rounded-full bg-current" />
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
