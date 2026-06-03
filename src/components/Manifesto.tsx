import lineup from "@/assets/aura-lineup.jpg.asset.json";

export function Manifesto() {
  return (
    <section id="manifesto" className="py-24 md:py-40">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 grid md:grid-cols-12 gap-10">
        <div className="md:col-span-4 md:sticky md:top-28 self-start">
          <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Manifesto</div>
          <h2 className="mt-6 font-display text-5xl md:text-6xl leading-[0.95]">
            Não vendemos produtos.
            <span className="italic block">Entregamos rituais.</span>
          </h2>
        </div>
        <div className="md:col-span-7 md:col-start-6 space-y-8 text-[color:var(--stone)] text-lg leading-relaxed font-light">
          <p>
            Cada Aura Box é montada como um editorial — papel, peso, perfume e silêncio
            entre os objetos. O que está dentro importa. O que se sente ao abrir importa mais.
          </p>
          <p>
            A chave é nosso símbolo. Ela não tranca: ela abre. Abre uma noite,
            uma pausa, um treino, um cuidado. Abre a versão de alguém que talvez
            só você saiba enxergar.
          </p>
          <div className="pt-6 grid grid-cols-2 gap-6 text-[color:var(--ink)]">
            <div>
              <div className="font-display text-4xl">04</div>
              <div className="text-xs tracking-editorial uppercase mt-2">Auras na coleção</div>
            </div>
            <div>
              <div className="font-display text-4xl">100%</div>
              <div className="text-xs tracking-editorial uppercase mt-2">Curadoria à mão</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-24 mx-auto max-w-[1600px] px-6 md:px-12">
        <div className="aspect-[16/5] overflow-hidden bg-white">
          <img
            src={lineup.url}
            alt="Coleção Aura Box — Spicy, Peace, Gym, Zen"
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
