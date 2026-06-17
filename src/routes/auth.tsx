import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: (s.redirect as string) || "/memories/new",
  }),
  head: () => ({ meta: [{ title: "Entrar — Aura Box" }] }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: redirect });
    });
  }, [navigate, redirect]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(redirect)}`,
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        if (!data.session) {
          setSuccess("Conta criada. Confirme seu e-mail e você voltará automaticamente para finalizar sua Aura Memory.");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      navigate({ to: redirect });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro inesperado";
      setError(message.includes("Email not confirmed") ? "Confirme seu e-mail antes de entrar." : message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] flex items-center justify-center px-6">
      <div className="w-full max-w-md">
        <Link to="/" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">
          ← Voltar
        </Link>
        <h1 className="mt-8 font-display text-5xl leading-none">
          {mode === "signin" ? "Entrar" : "Criar conta"}
        </h1>
        <p className="mt-3 text-sm text-[color:var(--stone)]">
          {mode === "signin"
            ? "Acesse para criar e gerenciar suas Aura Memories."
            : "Crie sua conta para começar a montar memórias inesquecíveis."}
        </p>

        <form onSubmit={onSubmit} className="mt-10 space-y-5">
          {mode === "signup" && (
            <div>
              <label className="text-xs tracking-editorial uppercase">Nome</label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]"
              />
            </div>
          )}
          <div>
            <label className="text-xs tracking-editorial uppercase">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]"
            />
          </div>
          <div>
            <label className="text-xs tracking-editorial uppercase">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]"
            />
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
          {success && <p className="text-xs text-[color:var(--stone)] leading-relaxed">{success}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[color:var(--ink)] text-[color:var(--bone)] py-4 text-xs tracking-editorial uppercase hover:opacity-90 disabled:opacity-50"
          >
            {loading ? "Aguarde..." : mode === "signin" ? "Entrar" : "Criar conta"}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMode(mode === "signin" ? "signup" : "signin");
            setError(null);
            setSuccess(null);
          }}
          className="mt-6 text-xs tracking-editorial uppercase opacity-60 hover:opacity-100"
        >
          {mode === "signin" ? "Não tem conta? Criar conta" : "Já tem conta? Entrar"}
        </button>
      </div>
    </div>
  );
}
