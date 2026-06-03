import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { listAllMemoriesAdmin } from "@/lib/memories.functions";

export const Route = createFileRoute("/_authenticated/admin/memories")({
  head: () => ({ meta: [{ title: "Admin — Aura Memories" }] }),
  component: AdminMemoriesPage,
});

type Row = Awaited<ReturnType<typeof listAllMemoriesAdmin>>[number];

function AdminMemoriesPage() {
  const fetchAll = useServerFn(listAllMemoriesAdmin);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAll()
      .then(setRows)
      .catch((e) => setError(e instanceof Error ? e.message : "Erro"));
  }, [fetchAll]);

  if (error) return <div className="min-h-screen flex items-center justify-center px-6 text-sm">{error}</div>;
  if (!rows) return <div className="min-h-screen flex items-center justify-center text-sm">Carregando...</div>;

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] px-6 py-16">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">← Início</Link>
        <h1 className="mt-6 font-display text-5xl">Admin — Memórias</h1>

        <div className="mt-10 border border-[color:var(--ink)]/15">
          <table className="w-full text-sm">
            <thead className="text-xs tracking-editorial uppercase text-[color:var(--stone)] border-b border-[color:var(--ink)]/10">
              <tr>
                <th className="text-left p-3">Cliente</th>
                <th className="text-left p-3">Pedido</th>
                <th className="text-left p-3">Memória</th>
                <th className="text-left p-3">Data</th>
                <th className="text-right p-3">Ações</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const profile = r.profiles as { email?: string; full_name?: string } | null;
                return (
                  <tr key={r.id} className="border-b border-[color:var(--ink)]/10">
                    <td className="p-3">{profile?.full_name || profile?.email || r.user_id.slice(0, 8)}</td>
                    <td className="p-3 font-mono text-xs">{r.order_id.slice(0, 8)}</td>
                    <td className="p-3">
                      <div>{r.memory_title}</div>
                      <div className="text-xs text-[color:var(--stone)]">para {r.recipient_name}</div>
                    </td>
                    <td className="p-3 text-xs">{new Date(r.created_at).toLocaleDateString()}</td>
                    <td className="p-3 text-right space-x-3">
                      <a href={`/m/${r.slug}`} target="_blank" rel="noreferrer" className="text-xs tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5">
                        Ver
                      </a>
                      {r.qr_code_url && (
                        <a href={r.qr_code_url} download={`aura-${r.slug}.png`} className="text-xs tracking-editorial uppercase opacity-70 hover:opacity-100">
                          QR
                        </a>
                      )}
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr><td colSpan={5} className="p-6 text-center text-sm text-[color:var(--stone)]">Nenhuma memória ainda.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
