import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/CTA";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/aura-memories")({
  head: () => ({
    meta: [
      { title: "Aura Memories — Crie uma lembrança permanente" },
      {
        name: "description",
        content:
          "Adicione palavras, imagens e uma música especial para transformar este presente em uma lembrança permanente.",
      },
      { property: "og:title", content: "Aura Memories — Uma lembrança permanente" },
      {
        property: "og:description",
        content:
          "Transforme um presente em memória eterna. Palavras, imagens e uma trilha sonora para sempre.",
      },
    ],
  }),
  component: AuraMemoriesPage,
});

function AuraMemoriesPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  async function onStart() {
    setLoading(true);
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      navigate({ to: "/memories/new" });
    } else {
      navigate({ to: "/auth", search: { redirect: "/memories/new" } });
    }
  }

  return (
    <div className="bg-[#F5F2EE] text-[color:var(--ink)] min-h-screen">
      <Nav />
      <main>
        <section className="relative pt-40 pb-32 md:pt-56 md:pb-40 px-6 md:px-12 overflow-hidden">
          <div className="mx-auto max-w-4xl text-center">
            <div className="flex items-center justify-center gap-4 text-[10px] tracking-editorial uppercase text-[color:var(--stone)] opacity-80 animate-fade-up">
              <span className="h-px w-10 bg-current opacity-40" />
              <span>Aura Memories</span>
              <span className="h-px w-10 bg-current opacity-40" />
            </div>

            <h1
              className="mt-10 font-display text-5xl md:text-7xl leading-[1.02] text-balance animate-fade-up"
              style={{ animationDelay: "120ms" }}
            >
              Crie algo que poderá ser
              <span className="italic font-light"> revisitado para sempre.</span>
            </h1>

            <p
              className="mt-8 max-w-xl mx-auto text-base md:text-lg leading-relaxed text-[color:var(--stone)] font-light animate-fade-up"
              style={{ animationDelay: "260ms" }}
            >
              Adicione palavras, imagens e uma música especial para transformar
              este presente em uma lembrança permanente. Tudo é guardado em uma
              página única, acessível por QR Code.
            </p>

            <div
              className="mt-14 flex flex-col items-center gap-6 animate-fade-up"
              style={{ animationDelay: "420ms" }}
            >
              <button
                onClick={onStart}
                disabled={loading}
                className="group relative inline-flex items-center gap-4 px-14 py-5 bg-[color:var(--ink)] text-[color:var(--bone)] text-[10px] tracking-[0.4em] uppercase overflow-hidden transition-all duration-500 hover:gap-6 disabled:opacity-50"
              >
                <span className="relative z-10">
                  {loading ? "Preparando…" : "Começar memória"}
                </span>
                <span className="relative z-10 transition-transform duration-500 group-hover:translate-x-1">
                  →
                </span>
                <span className="absolute inset-0 bg-[color:var(--stone)] -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
              </button>
              <p className="text-[10px] tracking-editorial uppercase opacity-50 text-center max-w-xs">
                Você criará uma conta para guardar a memória com segurança.
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
