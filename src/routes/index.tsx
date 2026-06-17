import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { Manifesto } from "@/components/Manifesto";
import { Boxes } from "@/components/Boxes";
import { Process } from "@/components/Process";
import { AuraMemories } from "@/components/AuraMemories";
import { MemoryExample } from "@/components/MemoryExample";
import { BrandManifesto } from "@/components/BrandManifesto";
import { CTA, Footer } from "@/components/CTA";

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
        <Process />
        <MemoryExample />
        <AuraMemories />
        <BrandManifesto />
        <CTA />
      </main>
      <Footer />
    </div>
  );
}
