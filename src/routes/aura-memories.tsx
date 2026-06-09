import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/CTA";
import { saveDraft } from "@/lib/memory-draft";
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
  return (
    <div className="bg-[#F5F2EE] text-[color:var(--ink)] min-h-screen">
      <Nav />
      <main>
        <MemoryHero />
        <MemoryForm />
      </main>
      <Footer />
    </div>
  );
}

function MemoryHero() {
  return (
    <section className="relative pt-40 pb-20 md:pt-56 md:pb-28 px-6 md:px-12 overflow-hidden">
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
          Adicione palavras, imagens e uma música especial para transformar este
          presente em uma lembrança permanente.
        </p>

        <div
          className="mt-14 flex flex-col items-center gap-3 animate-fade-up"
          style={{ animationDelay: "420ms" }}
        >
          <div className="w-px h-16 bg-gradient-to-b from-[color:var(--ink)]/40 to-transparent" />
          <span className="text-[9px] tracking-[0.5em] uppercase opacity-50">
            Comece a memória
          </span>
        </div>
      </div>
    </section>
  );
}

function MemoryForm() {
  const navigate = useNavigate();
  const [photos, setPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const next = [...photos, ...Array.from(files)].slice(0, 5);
    setPhotos(next);
  };

  const removePhoto = (i: number) => {
    setPhotos(photos.filter((_, idx) => idx !== i));
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    const fd = new FormData(e.currentTarget);
    const draft = {
      recipientName: String(fd.get("recipientName") || "").trim(),
      memoryTitle: String(fd.get("recipientName") || "").trim()
        ? `Para ${String(fd.get("recipientName"))}`
        : "Aura Memory",
      message: String(fd.get("message") || "").trim(),
      spotifyUrl: String(fd.get("spotifyUrl") || "").trim(),
      specialDate: String(fd.get("specialDate") || ""),
      hasPhotos: photos.length > 0,
    };

    if (!draft.recipientName || !draft.message) {
      setError("Preencha nome e mensagem.");
      setSubmitting(false);
      return;
    }

    saveDraft(draft);

    // Verifica se já está autenticado — se sim, vai direto pro wizard;
    // senão, redireciona para /auth e volta com o rascunho preservado.
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      navigate({ to: "/_authenticated/memories/new", search: { fromDraft: "1" } });
    } else {
      navigate({ to: "/auth", search: { redirect: "/_authenticated/memories/new?fromDraft=1" } });
    }
  };



  return (
    <section className="px-6 md:px-12 pb-32">
      <form
        onSubmit={onSubmit}
        className="mx-auto max-w-2xl space-y-14 animate-fade-up"
        style={{ animationDelay: "560ms" }}
      >
        <Field
          eyebrow="I"
          label="Para quem é esta memória"
          hint="O nome de quem irá receber"
        >
          <input
            type="text"
            name="recipientName"
            required
            maxLength={120}
            placeholder="Ex.: Maria, meu amor"
            className="memory-input"
          />
        </Field>

        <Field
          eyebrow="II"
          label="Sua mensagem"
          hint="Escreva com calma. Será lida muitas vezes."
        >
          <textarea
            name="message"
            required
            maxLength={1500}
            rows={6}
            placeholder="As palavras que você nunca disse em voz alta…"
            className="memory-input resize-none leading-relaxed"
          />
        </Field>

        <Field
          eyebrow="III"
          label="Imagens"
          hint="Até cinco fotografias. Escolha as que importam."
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={photos.length >= 5}
            className="w-full border border-[color:var(--ink)]/15 border-dashed py-10 px-6 text-center transition-all duration-500 hover:border-[color:var(--ink)]/60 hover:bg-[color:var(--ink)]/[0.02] disabled:opacity-40 disabled:cursor-not-allowed group"
          >
            <div className="font-display italic text-2xl md:text-3xl text-[color:var(--ink)]/80 group-hover:text-[color:var(--ink)] transition-colors">
              Adicionar fotografias
            </div>
            <div className="mt-3 text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">
              {photos.length} de 5 selecionadas
            </div>
          </button>

          {photos.length > 0 && (
            <div className="mt-6 grid grid-cols-5 gap-3">
              {photos.map((p, i) => (
                <div
                  key={i}
                  className="relative aspect-square overflow-hidden bg-[color:var(--ink)]/5 animate-fade-up"
                >
                  <img
                    src={URL.createObjectURL(p)}
                    alt={`Foto ${i + 1}`}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    aria-label="Remover foto"
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-[color:var(--bone)]/90 text-[color:var(--ink)] text-xs flex items-center justify-center opacity-0 hover:opacity-100 group-hover:opacity-100 transition-opacity"
                    style={{ opacity: 1 }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </Field>

        <Field
          eyebrow="IV"
          label="Uma trilha sonora"
          hint="Spotify ou YouTube. A canção que conta a história."
        >
          <input
            type="url"
            name="spotifyUrl"
            maxLength={500}
            placeholder="https://open.spotify.com/track/…"
            className="memory-input"
          />
        </Field>

        <Field
          eyebrow="V"
          label="Data especial"
          hint="Opcional. Um dia que mereça ser lembrado."
        >
          <input type="date" name="specialDate" className="memory-input" />
        </Field>

        <div className="pt-8 flex flex-col items-center gap-6">
          {error && (
            <p className="text-xs text-red-700 tracking-wide">{error}</p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="group relative inline-flex items-center gap-4 px-14 py-5 bg-[color:var(--ink)] text-[color:var(--bone)] text-[10px] tracking-[0.4em] uppercase overflow-hidden transition-all duration-500 hover:gap-6 disabled:opacity-50"
          >
            <span className="relative z-10">{submitting ? "Preparando…" : "Continuar"}</span>
            <span className="relative z-10 transition-transform duration-500 group-hover:translate-x-1">
              →
            </span>
            <span className="absolute inset-0 bg-[color:var(--stone)] -translate-x-full group-hover:translate-x-0 transition-transform duration-700" />
          </button>
          <p className="text-[10px] tracking-editorial uppercase opacity-50 text-center max-w-xs">
            Próximo passo: criar sua conta para guardar a memória com segurança.
          </p>
        </div>
      </form>

      <style>{`
        .memory-input {
          width: 100%;
          background: transparent;
          border: none;
          border-bottom: 1px solid color-mix(in oklab, var(--ink) 20%, transparent);
          padding: 14px 2px;
          font-family: var(--font-body);
          font-weight: 300;
          font-size: 17px;
          color: var(--ink);
          letter-spacing: 0.01em;
          outline: none;
          transition: border-color 500ms ease, padding 500ms ease;
        }
        .memory-input::placeholder {
          color: color-mix(in oklab, var(--ink) 35%, transparent);
          font-style: italic;
          font-weight: 300;
        }
        .memory-input:focus {
          border-bottom-color: var(--ink);
          padding-bottom: 18px;
        }
        textarea.memory-input {
          border: 1px solid color-mix(in oklab, var(--ink) 15%, transparent);
          padding: 18px 20px;
        }
        textarea.memory-input:focus {
          border-color: var(--ink);
          padding-bottom: 18px;
        }
      `}</style>
    </section>
  );
}

function Field({
  eyebrow,
  label,
  hint,
  children,
}: {
  eyebrow: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="group">
      <div className="flex items-baseline gap-6 mb-4">
        <span className="font-display italic text-2xl text-[color:var(--ink)]/40">
          {eyebrow}
        </span>
        <div className="flex-1">
          <label className="block font-display text-2xl md:text-3xl leading-tight">
            {label}
          </label>
          {hint && (
            <p className="mt-1.5 text-xs tracking-wide-2 uppercase text-[color:var(--stone)] opacity-80">
              {hint}
            </p>
          )}
        </div>
      </div>
      <div className="pl-0 md:pl-14">{children}</div>
    </div>
  );
}
