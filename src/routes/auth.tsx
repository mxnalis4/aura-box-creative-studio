import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>) => ({
    redirect: (s.redirect as string) || "/memories/new",
  }),
  head: () => ({
    meta: [
      { title: "Entrar — Aura Box" },
      {
        name: "description",
        content:
          "Acesse a Aura Box com um clique e crie suas Aura Memories: página digital personalizada com mensagem, fotos e música.",
      },
      { property: "og:title", content: "Entrar — Aura Box" },
      {
        property: "og:description",
        content: "Continue com Google ou receba um código de acesso por e-mail.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.4a5.5 5.5 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.6-5.2 3.6-8.8Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3a7.2 7.2 0 0 1-10.7-3.8H1.3v3.1A12 12 0 0 0 12 24Z"
      />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1Z" />
      <path
        fill="#EA4335"
        d="M12 4.8c1.8 0 3.4.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1A7.2 7.2 0 0 1 12 4.8Z"
      />
    </svg>
  );
}

const friendly = (raw: string) => {
  const m = raw.toLowerCase();
  if (m.includes("rate") || m.includes("too many") || m.includes("seconds"))
    return "Aguarde alguns instantes antes de solicitar um novo código.";
  if (m.includes("expired")) return "Esse código expirou. Envie um novo código para continuar.";
  if (m.includes("invalid") && m.includes("email")) return "Confira seu e-mail e tente novamente.";
  if (m.includes("token") || m.includes("otp") || m.includes("invalid"))
    return "Esse código não está correto. Confira seu e-mail e tente novamente.";
  return "Não conseguimos concluir o acesso agora. Tente novamente em alguns instantes.";
};

type View = "options" | "email" | "code";

function AuthPage() {
  const navigate = useNavigate();
  const { redirect } = Route.useSearch();
  const [view, setView] = useState<View>("options");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) navigate({ to: redirect });
    });
  }, [navigate, redirect]);

  // Entra automaticamente quando a sessão chega (link do e-mail aberto em outra aba).
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === "SIGNED_IN" || event === "INITIAL_SESSION")) {
        navigate({ to: redirect });
      }
    });
    return () => data.subscription.unsubscribe();
  }, [navigate, redirect]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function withGoogle() {
    setError(null);
    setStatus("Conectando ao Google...");
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        setError("Não conseguimos concluir o acesso agora. Tente novamente em alguns instantes.");
        setStatus(null);
        return;
      }
      if (result.redirected) return;
      navigate({ to: redirect });
    } catch {
      setError("Não conseguimos concluir o acesso agora. Tente novamente em alguns instantes.");
    } finally {
      setStatus(null);
    }
  }

  async function sendCode(e?: React.FormEvent) {
    e?.preventDefault();
    if (!email.trim()) return;
    setError(null);
    setStatus("Enviando código...");
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        emailRedirectTo: `${window.location.origin}/auth?redirect=${encodeURIComponent(redirect)}`,
      },
    });
    setStatus(null);
    if (error) {
      setError(friendly(error.message));
      return;
    }
    setCooldown(30);
    setView("code");
    setTimeout(() => codeRef.current?.focus(), 320);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStatus("Verificando código...");
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: "email",
    });
    setStatus(null);
    if (error) {
      setError(friendly(error.message));
      return;
    }
    navigate({ to: redirect });
  }

  const busy = status !== null;
  const fieldClass =
    "mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-4 text-base focus:outline-none focus:border-[color:var(--ink)] transition-colors";

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100 transition-opacity"
        >
          ← Voltar
        </Link>

        <div className="mt-10 h-px w-16 bg-[color:var(--ink)]/25" />

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={view}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -16 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {view === "options" && (
              <div>
                <h1 className="mt-8 font-display text-5xl leading-none">Entrar</h1>
                <p className="mt-3 text-sm text-[color:var(--stone)]">
                  Crie e gerencie suas Aura Memories.
                </p>

                <button
                  type="button"
                  onClick={withGoogle}
                  disabled={busy}
                  className="mt-10 w-full flex items-center justify-center gap-3 border border-[color:var(--ink)] bg-[color:var(--ink)] text-[color:var(--bone)] py-4 text-xs tracking-editorial uppercase hover:opacity-90 active:scale-[0.99] transition-all disabled:opacity-50"
                >
                  <span className="bg-white rounded-full p-1 flex items-center justify-center">
                    <GoogleGlyph />
                  </span>
                  {status === "Conectando ao Google..." ? "Conectando..." : "Continuar com Google"}
                </button>

                <div className="my-8 flex items-center gap-4 text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">
                  <span className="h-px flex-1 bg-[color:var(--ink)]/15" />
                  ou
                  <span className="h-px flex-1 bg-[color:var(--ink)]/15" />
                </div>

                <button
                  type="button"
                  onClick={() => setView("email")}
                  className="w-full py-4 text-xs tracking-editorial uppercase border border-[color:var(--ink)]/25 hover:border-[color:var(--ink)] transition-colors"
                >
                  Continuar com e-mail
                </button>
              </div>
            )}

            {view === "email" && (
              <form onSubmit={sendCode}>
                <h1 className="mt-8 font-display text-5xl leading-none">Entrar com e-mail</h1>
                <p className="mt-3 text-sm text-[color:var(--stone)]">
                  Enviamos um código de acesso — sem senha.
                </p>
                <div className="mt-10">
                  <label htmlFor="email" className="text-xs tracking-editorial uppercase">
                    E-mail
                  </label>
                  <input
                    id="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    autoFocus
                    placeholder="Digite seu e-mail"
                    value={email}
                    onChange={(ev) => setEmail(ev.target.value)}
                    required
                    className={fieldClass}
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="mt-8 w-full bg-[color:var(--ink)] text-[color:var(--bone)] py-4 text-xs tracking-editorial uppercase hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {status ?? "Receber código de acesso"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setView("options");
                  }}
                  className="mt-6 text-xs tracking-editorial uppercase opacity-60 hover:opacity-100"
                >
                  ← Voltar para opções de acesso
                </button>
              </form>
            )}

            {view === "code" && (
              <form onSubmit={verify}>
                <h1 className="mt-8 font-display text-5xl leading-none">Confira seu e-mail</h1>
                <p className="mt-3 text-sm text-[color:var(--stone)]">
                  Enviamos um acesso para {email}. Digite o código de 6 dígitos do e-mail — ou
                  simplesmente toque no botão do e-mail e você entra automaticamente.
                </p>
                <div className="mt-10">
                  <label htmlFor="code" className="text-xs tracking-editorial uppercase">
                    Código de 6 dígitos
                  </label>
                  <input
                    id="code"
                    ref={codeRef}
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    pattern="[0-9]*"
                    maxLength={6}
                    placeholder="——————"
                    value={code}
                    onChange={(ev) => setCode(ev.target.value.replace(/\D/g, ""))}
                    required
                    className={`${fieldClass} text-center text-2xl tracking-[0.5em]`}
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy || code.length < 6}
                  className="mt-8 w-full bg-[color:var(--ink)] text-[color:var(--bone)] py-4 text-xs tracking-editorial uppercase hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {status ?? "Entrar"}
                </button>
                <div className="mt-6 flex items-center justify-between text-xs tracking-editorial uppercase">
                  <button
                    type="button"
                    disabled={cooldown > 0 || busy}
                    onClick={() => sendCode()}
                    className="opacity-60 hover:opacity-100 disabled:opacity-40"
                  >
                    {cooldown > 0 ? `Reenviar em ${cooldown}s` : "Reenviar código"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setCode("");
                      setView("email");
                    }}
                    className="opacity-60 hover:opacity-100"
                  >
                    Trocar e-mail
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </AnimatePresence>

        <div aria-live="polite" className="min-h-6 mt-6">
          {error && <p className="text-xs text-[color:var(--stone)] italic">{error}</p>}
        </div>
      </div>
    </div>
  );
}
