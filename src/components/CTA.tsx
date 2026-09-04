import chaveAura from "@/assets/chave-aura.png.asset.json";
import { Stagger, RevealItem } from "./Reveal";

export function CTA() {
  return (
    <section id="cta" className="bg-[color:var(--ink)] text-[color:var(--bone)] py-32 md:py-48 relative overflow-hidden">
      <Stagger className="mx-auto max-w-[1400px] px-6 md:px-12 text-center relative" stagger={0.14}>
        <RevealItem>
          <img
            src={chaveAura.url}
            alt="Chave ornamentada Aura"
            className="w-12 md:w-16 h-auto mx-auto mb-10 animate-key drop-shadow-[0_6px_20px_rgba(255,255,255,0.18)]"
            width={465}
            height={1319}
            loading="lazy"
            draggable={false}
          />
        </RevealItem>
        <RevealItem as="h2" className="font-display text-6xl md:text-[10rem] leading-[0.85] text-balance">
          A chave está
          <span className="italic block">com você.</span>
        </RevealItem>
        <RevealItem as="p" className="mt-10 max-w-md mx-auto text-[color:var(--bone)]/70 whitespace-pre-line">
          Porque algumas pessoas merecem {"\n"}
          mais do que um presente comum.
        </RevealItem>
        <RevealItem>
          <a
            href="#boxes"
            className="mt-12 inline-flex items-center gap-3 border border-[color:var(--bone)] px-10 py-5 text-xs tracking-editorial uppercase hover:bg-[color:var(--bone)] hover:text-[color:var(--ink)] transition-colors"
          >
            Explorar a coleção →
          </a>
        </RevealItem>
      </Stagger>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="bg-[color:var(--bone)] border-t border-[color:var(--ink)]/15">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 py-12 grid md:grid-cols-3 gap-8 text-xs tracking-editorial uppercase text-[color:var(--stone)]">
        <div className="space-y-2">
          <div>© Aura Box — {new Date().getFullYear()}</div>
          <a
            href="mailto:beaurabox@gmail.com"
            className="block normal-case tracking-normal text-[color:var(--ink)] hover:underline"
          >
            beaurabox@gmail.com
          </a>
          <a
            href="https://wa.me/5561981201377"
            target="_blank"
            rel="noopener noreferrer"
            className="block normal-case tracking-normal text-[color:var(--ink)] hover:underline"
          >
            WhatsApp +55 61 98120-1377
          </a>
        </div>
        <div className="md:text-center font-display italic text-base normal-case tracking-normal text-[color:var(--ink)]">
          Uma nova forma de presentear.
        </div>
        <div className="md:text-right">
          <a href="https://instagram.com/auraboxstore" className="border-b border-[color:var(--ink)] pb-0.5">
            @auraboxstore
          </a>
        </div>
      </div>
    </footer>
  );
}
