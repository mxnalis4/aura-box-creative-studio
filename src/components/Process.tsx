import { Stagger, RevealItem } from "./Reveal";

const steps = [
  { n: "01", t: "Escolha uma aura certa.", d: "Cada box nasce de uma atmosfera única. Escolha a narrativa que melhor traduz quem vai receber." },
  { n: "02", t: "Personalize o gesto.", d: "Reúna imagens, palavras de afeto e uma trilha sonora especial em uma memória digital criada para permanecer." },
  { n: "03", t: "Entregue uma experiência.", d: "Quando a intenção e curadoria se encontram, nasce uma experiência que vai além do presente." },
];

export function Process() {
  return (
    <section className="bg-[color:var(--bone)] py-24 md:py-40">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12">
        <Stagger className="grid md:grid-cols-12 gap-10 mb-16" stagger={0.1}>
          <div className="md:col-span-5">
            <RevealItem className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Como funciona</RevealItem>
            <RevealItem as="h2" className="mt-6 font-display text-5xl md:text-6xl leading-[0.95]">
              Três gestos.
              <span className="italic block">Uma memória.</span>
            </RevealItem>
          </div>
        </Stagger>
        <Stagger className="grid md:grid-cols-3 gap-px bg-[color:var(--ink)]/15" stagger={0.15}>
          {steps.map((s) => (
            <RevealItem key={s.n} className="bg-[color:var(--bone)] p-10 md:p-12 min-h-[280px] flex flex-col">
              <div className="font-display text-6xl">{s.n}</div>
              <div className="mt-auto pt-10">
                <h3 className="font-display text-2xl">{s.t}</h3>
                <p className="mt-3 text-[color:var(--stone)] leading-relaxed">{s.d}</p>
              </div>
            </RevealItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}
