import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Criar nova senha — Aura Box" },
      { name: "description", content: "Defina uma nova senha para sua conta Aura Box." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Criar nova senha — Aura Box" },
      { property: "og:description", content: "Defina uma nova senha para sua conta Aura Box." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setMsg("Use pelo menos 8 caracteres.");
    if (password !== confirm) return setMsg("As senhas não coincidem.");
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMsg("O link expirou ou é inválido. Solicite um novo.");
    navigate({ to: "/admin" });
  }

  const field =
    "mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-4 py-4 text-base focus:outline-none focus:border-[color:var(--ink)]";

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] flex items-center justify-center px-6 py-16">
      <form onSubmit={submit} className="w-full max-w-md">
        <h1 className="font-display text-5xl leading-none">Nova senha</h1>
        <div className="mt-10">
          <label htmlFor="pw" className="text-xs tracking-editorial uppercase">Nova senha</label>
          <input id="pw" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        </div>
        <div className="mt-6">
          <label htmlFor="pw2" className="text-xs tracking-editorial uppercase">Confirmar senha</label>
          <input id="pw2" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className={field} />
        </div>
        <button type="submit" disabled={busy} className="mt-8 w-full bg-[color:var(--ink)] text-[color:var(--bone)] py-4 text-xs tracking-editorial uppercase disabled:opacity-50">
          {busy ? "Salvando..." : "Salvar senha"}
        </button>
        <p aria-live="polite" className="mt-6 min-h-6 text-xs italic text-[color:var(--stone)]">{msg}</p>
      </form>
    </div>
  );
}
