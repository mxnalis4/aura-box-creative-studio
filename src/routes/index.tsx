import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Manifesto } from "@/components/Manifesto";
import { Boxes } from "@/components/Boxes";
import { Process } from "@/components/Process";
import { AuraMemories } from "@/components/AuraMemories";
import { CTA, Footer } from "@/components/CTA";
import { catalogQuery } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Aura Box — Existe uma aura para cada pessoa" },
      {
        name: "description",
        content:
          "Presentes editoriais e personalizados. Quatro auras, quatro mundos: Spicy, Peace, Gym e Zen. Cada caixa é um ritual.",
      },
      { property: "og:title", content: "Aura Box — Existe uma aura para cada pessoa" },
      {
        property: "og:description",
        content: "Presentes curados como editoriais. Descubra qual Aura conversa com você.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  errorComponent: ({ error }) => <div role="alert" className="p-10">{error instanceof Error ? error.message : "Erro ao carregar."}</div>,
  notFoundComponent: () => <div className="p-10">Página não encontrada.</div>,
  component: Index,
});

function Index() {
  return (
    <div className="bg-[color:var(--bone)] text-[color:var(--ink)] min-h-screen">
      <Nav />
      <main>
        <Hero />
        <Manifesto />
        <Boxes />
        <AuraMemories />
        <Process />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
