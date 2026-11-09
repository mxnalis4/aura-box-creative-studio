import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/admin-login")({
  head: () => ({
    meta: [
      { title: "Acesso administrativo — Aura Box" },
      { name: "description", content: "Área restrita aos administradores da Aura Box." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Acesso administrativo — Aura Box" },
      { property: "og:description", content: "Área restrita aos administradores da Aura Box." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminLogin,
});

const field =
  "mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-4 text-base focus:outline-none focus:border-[color:var(--ink)] transition-colors";

function AdminLogin() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) {
      setBusy(false);
      setMsg("E-mail ou senha incorretos.");
      return;
    }
    const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
    setBusy(false);
    if (!isAdmin) {
      await supabase.auth.signOut();
      setMsg("Esta conta não tem acesso administrativo.");
      return;
    }
    navigate({ to: "/admin" });
  }

  async function forgot(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    setMsg("Se este e-mail estiver cadastrado, você receberá um link para criar uma nova senha.");
  }

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <Link to="/" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">← Início</Link>
        <div className="mt-10 text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">— Área restrita</div>
        <h1 className="mt-4 font-display text-5xl leading-none">
          {mode === "login" ? "Admin" : "Nova senha"}
        </h1>
        <form onSubmit={mode === "login" ? login : forgot} className="mt-10">
          <label htmlFor="email" className="text-xs tracking-editorial uppercase">E-mail</label>
          <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          {mode === "login" && (
            <div className="mt-6">
              <label htmlFor="password" className="text-xs tracking-editorial uppercase">Senha</label>
              <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
            </div>
          )}
          <button type="submit" disabled={busy} className="mt-8 w-full bg-[color:var(--ink)] text-[color:var(--bone)] py-4 text-xs tracking-editorial uppercase hover:opacity-90 disabled:opacity-50">
            {busy ? "Aguarde..." : mode === "login" ? "Entrar" : "Enviar link"}
          </button>
        </form>
        <button
          type="button"
          onClick={() => { setMsg(null); setMode(mode === "login" ? "forgot" : "login"); }}
          className="mt-6 text-xs tracking-editorial uppercase opacity-60 hover:opacity-100"
        >
          {mode === "login" ? "Esqueci minha senha" : "← Voltar ao login"}
        </button>
        <p aria-live="polite" className="mt-6 min-h-6 text-xs italic text-[color:var(--stone)]">{msg}</p>
      </div>
    </div>
  );
}
