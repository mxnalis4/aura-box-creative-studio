import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";

export const Route = createFileRoute("/memoria-cadastrada")({
  validateSearch: (s: Record<string, unknown>) =>
    z.object({ slug: z.string().optional() }).parse(s),
  head: () => ({
    meta: [
      { title: "Sua Aura Memorie foi cadastrada" },
      { name: "description", content: "Sua Aura Memory foi salva com sucesso." },
    ],
  }),
  component: SuccessPage,
});

function SuccessPage() {
  const { slug } = Route.useSearch();
  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-[color:var(--bone)] text-[color:var(--ink)]">
      <div className="max-w-md text-center animate-fade-up">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">
          — Concluído
        </div>
        <h1 className="mt-6 font-display text-5xl leading-none">
          Sua Aura Memorie foi <span className="italic">cadastrada.</span>
        </h1>
        <p className="mt-6 text-sm text-[color:var(--stone)] font-light leading-relaxed">
          Salvamos sua memory com segurança. Você pode revisitá-la, baixar o QR
          Code e enviar a quem importa.
        </p>
        <div className="mt-10 flex flex-col gap-3 items-center">
          {slug && (
            <Link
              to="/m/$slug"
              params={{ slug }}
              className="bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-[10px] tracking-[0.3em] uppercase hover:opacity-90 transition"
            >
              Ver minha memory
            </Link>
          )}
          <Link
            to="/memories"
            className="text-[10px] tracking-[0.3em] uppercase opacity-70 hover:opacity-100 pt-2"
          >
            Minhas memories →
          </Link>
        </div>
      </div>
    </div>
  );
}
