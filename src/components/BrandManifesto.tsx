export function BrandManifesto() {
  return (
    <section className="bg-[color:var(--bone)] py-32 md:py-48 border-t border-[color:var(--ink)]/10">
      <div className="mx-auto max-w-[1100px] px-6 md:px-12 text-center">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Manifesto</div>
        <h2 className="mt-8 font-display text-5xl md:text-7xl leading-[0.95]">
          Não criamos
          <span className="italic font-light"> presentes.</span>
        </h2>
        <div className="mt-12 space-y-6 max-w-xl mx-auto text-[color:var(--stone)] text-lg leading-relaxed font-light">
          <p>Criamos pausas.</p>
          <p>Criamos reencontros.</p>
          <p>Criamos lembranças capazes de atravessar o tempo.</p>
          <div className="h-px w-16 bg-[color:var(--ink)]/30 mx-auto my-10" />
          <p>Porque alguns objetos são esquecidos.</p>
          <p className="font-display italic text-2xl text-[color:var(--ink)]">
            Mas certas emoções merecem permanecer.
          </p>
        </div>
        <div className="mt-16 text-xs tracking-editorial uppercase text-[color:var(--ink)]">
          Aura Box — Uma nova forma de presentear
        </div>
      </div>
    </section>
  );
}
