import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Stagger, RevealItem, Reveal } from "./Reveal";
import logoWord from "@/assets/logo-aura-word.png.asset.json";
import coupleImg from "@/assets/mock-couple.jpg.asset.json";
import portraitImg from "@/assets/mock-man.jpg.asset.json";
import handsImg from "@/assets/mock-hands.jpg.asset.json";
import qrCodeMockup from "@/assets/qr-code-mockup.png.asset.json";


export function AuraMemories() {
  const navigate = useNavigate();
  const [checking] = useState(false);

  function onCreate() {
    navigate({ to: "/aura-memories" });
  }

  return (
    <section id="memories" className="bg-[color:var(--bone)] py-24 md:py-40 overflow-hidden">
      <div className="mx-auto max-w-[1600px] px-6 md:px-12 grid md:grid-cols-12 gap-12 md:gap-16 items-center">
        <Stagger className="md:col-span-6 md:order-1 order-2" stagger={0.1}>
          <RevealItem className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">
            — Aura Memories
          </RevealItem>
          <RevealItem as="h2" className="mt-6 font-display text-5xl md:text-6xl lg:text-7xl leading-[0.95] text-balance">
            O presente não termina
            <span className="italic font-light"> quando a caixa </span>
            é aberta.
          </RevealItem>
          <RevealItem as="p" className="mt-8 text-[color:var(--stone)] text-lg leading-relaxed max-w-lg font-light">
            Cada Aura Box pode incluir uma página digital exclusiva criada por você.
            Adicione uma mensagem especial, até 5 fotos e uma música marcante.
          </RevealItem>
          <RevealItem as="p" className="mt-4 text-[color:var(--stone)] text-base leading-relaxed max-w-lg font-light">
            Tudo acessado através de um QR Code exclusivo dentro da caixa.
          </RevealItem>
          <RevealItem as="p" className="mt-4 text-[color:var(--ink)] text-base leading-relaxed max-w-lg font-light italic">
            Uma lembrança que poderá ser revisitada para sempre.
          </RevealItem>

          <RevealItem>
            <button
              onClick={onCreate}
              disabled={checking}
              className="mt-10 inline-flex items-center gap-3 bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-xs tracking-editorial uppercase hover:opacity-90 transition disabled:opacity-50"
            >
              Criar minha memory →
            </button>
          </RevealItem>

          <RevealItem className="mt-10 flex items-center gap-4 text-xs tracking-editorial uppercase text-[color:var(--ink)]">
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
              Memory Digital
            </span>
          </RevealItem>
        </Stagger>

        {/* Mockup celular — réplica da página Aura Memory */}
        <Reveal className="md:col-span-6 md:order-2 order-1 flex justify-center">
          <div className="relative">
            <div className="relative w-[280px] md:w-[320px] aspect-[9/19] bg-[color:var(--ink)] rounded-[3rem] p-3 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.35)]">
              <div className="absolute top-3 left-1/2 -translate-x-1/2 w-24 h-6 bg-[color:var(--ink)] rounded-b-2xl z-10" />
              <div className="relative w-full h-full bg-[color:var(--bone)] rounded-[2.3rem] overflow-hidden flex flex-col">
                {/* topo: logo + título + destinatário */}
                <div className="pt-9 px-6 text-center">
                  <img
                    src={logoWord.url}
                    alt="Aura Box"
                    className="mx-auto h-auto w-14 opacity-90"
                    loading="lazy"
                  />
                  <div className="mt-4 text-[7px] uppercase tracking-[0.4em] text-[color:var(--stone)]">
                    — Aura Memory
                  </div>
                  <div className="mt-3 font-display text-[19px] leading-[1.1] text-[color:var(--ink)]">
                    Todos os nossos<br />
                    <span className="italic font-light">dias favoritos</span>
                  </div>
                  <div className="mt-2.5 text-[7px] uppercase tracking-[0.3em] text-[color:var(--stone)]">
                    para Beatriz
                  </div>
                  <p className="mt-4 font-display italic text-[10px] leading-relaxed text-[color:var(--ink)]/80">
                    "Se eu pudesse escolher de novo, escolheria você em todas as versões da minha vida."
                  </p>
                </div>

                {/* carrossel de polaroids */}
                <div className="mt-5 flex items-center justify-center gap-2 px-3">
                  <div className="w-9 shrink-0 rotate-[-5deg] bg-white p-1 pb-3 shadow-md opacity-60 blur-[1px]">
                    <img
                      src={portraitImg.url}
                      alt=""
                      className="w-full aspect-[4/5] object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="w-[128px] shrink-0 rotate-[1.5deg] bg-white p-1.5 pb-5 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.4)]">
                    <img
                      src={coupleImg.url}
                      alt="Casal em uma memória Aura"
                      className="w-full aspect-[4/5] object-cover"
                      loading="lazy"
                      width={768}
                      height={960}
                    />
                    <div className="mt-1.5 text-center font-display italic text-[7px] text-[color:var(--stone)]">
                      nosso primeiro verão
                    </div>
                  </div>
                  <div className="w-9 shrink-0 rotate-[6deg] bg-white p-1 pb-3 shadow-md opacity-60 blur-[1px]">
                    <img
                      src={handsImg.url}
                      alt=""
                      className="w-full aspect-[4/5] object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>
                <div className="mt-3 text-center text-[7px] tracking-[0.3em] text-[color:var(--stone)]">
                  02 / 05
                </div>

                {/* raspadinha */}
                <div className="mt-5 px-6 text-center">
                  <div className="text-[7px] uppercase tracking-[0.35em] text-[color:var(--stone)]">
                    Descobrir
                  </div>
                  <div className="mt-2 flex h-12 items-center justify-center bg-[color:var(--ink)]/10">
                    <span className="text-[7px] uppercase tracking-[0.35em] text-[color:var(--stone)]">
                      Raspe aqui
                    </span>
                  </div>
                  <div className="mt-2 text-[6px] uppercase tracking-[0.3em] text-[color:var(--stone)]">
                    Revelar mensagem
                  </div>
                </div>


                {/* player de vinil */}
                <div className="mt-auto px-3 pb-5">
                  <div className="flex items-center gap-2 rounded-[1.1rem] border border-[color:var(--ink)]/10 bg-[color:var(--bone)]/90 px-2.5 py-2 shadow-[0_12px_30px_-20px_rgba(0,0,0,0.6)]">
                    <div className="relative h-10 w-10 shrink-0">
                      <div
                        className="absolute inset-0.5 rounded-full animate-[spin_3.4s_linear_infinite]"
                        style={{
                          background:
                            "repeating-radial-gradient(circle at center, #1c1a19 0px, #1c1a19 2px, #2b2827 2px, #2b2827 4px)",
                        }}
                      >
                        <div className="absolute left-1/2 top-1/2 h-[42%] w-[42%] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full">
                          <img
                            src={coupleImg.url}
                            alt=""
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      </div>
                      <svg viewBox="0 0 34 34" className="absolute -right-0.5 -top-0.5 h-6 w-6 text-[color:var(--ink)]" aria-hidden>
                        <circle cx="30" cy="4" r="3" fill="currentColor" />
                        <path d="M30 4 L14 24" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        <circle cx="13.4" cy="24.6" r="1.9" fill="currentColor" />
                      </svg>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-display text-[10px] leading-tight text-[color:var(--ink)]">
                        Nossa música
                      </div>
                      <div className="truncate text-[6px] uppercase tracking-[0.28em] text-[color:var(--stone)]">
                        trilha desta memory
                      </div>
                    </div>
                    <span className="text-[9px] text-[color:var(--stone)]">−</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -left-8 md:-left-16 top-1/3 w-20 h-20 md:w-24 md:h-24 bg-[color:var(--bone)] border border-[color:var(--ink)]/15 p-2 shadow-xl rotate-[-8deg]">
              <div
                className="w-full h-full"
                style={{
                  backgroundImage: "repeating-conic-gradient(var(--ink) 0% 25%, var(--bone) 0% 50%)",
                  backgroundSize: "10px 10px",
                }}
              />
              <div className="text-[7px] tracking-editorial uppercase text-[color:var(--stone)] text-center mt-1">Scan</div>
            </div>
          </div>
        </Reveal>

      </div>
    </section>
  );
}
