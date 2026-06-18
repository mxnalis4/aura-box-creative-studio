import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { listAllMemoriesAdmin } from "@/lib/memories.functions";
import { downloadMemoryKit } from "@/lib/memory-kit";

export const Route = createFileRoute("/_authenticated/admin/memories")({
  head: () => ({ meta: [{ title: "Admin — Aura Memories" }] }),
  component: AdminMemoriesPage,
});

type Row = Awaited<ReturnType<typeof listAllMemoriesAdmin>>[number];

function originUrl() {
  if (typeof window === "undefined") return "";
  return window.location.origin;
}

function AdminMemoriesPage() {
  const fetchAll = useServerFn(listAllMemoriesAdmin);
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAll()
      .then(setRows)
      .catch((e) => setError(e instanceof Error ? e.message : "Erro"));
  }, [fetchAll]);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const profile = r.profiles as { email?: string; full_name?: string } | null;
      return (
        r.recipient_name.toLowerCase().includes(q) ||
        r.memory_title.toLowerCase().includes(q) ||
        (profile?.email?.toLowerCase().includes(q) ?? false) ||
        (profile?.full_name?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rows, search]);

  if (error)
    return (
      <div className="min-h-screen flex items-center justify-center px-6 text-sm bg-[color:var(--bone)]">
        {error}
      </div>
    );
  if (!rows)
    return (
      <div className="min-h-screen flex items-center justify-center text-sm bg-[color:var(--bone)]">
        Carregando...
      </div>
    );

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] px-6 py-16">
      <div className="mx-auto max-w-6xl">
        <Link to="/" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">
          ← Início
        </Link>

        <header className="mt-6 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Curadoria</div>
            <h1 className="mt-3 font-display text-5xl md:text-6xl leading-none">
              Memórias <span className="font-light">criadas</span>
            </h1>
            <p className="mt-3 text-sm text-[color:var(--stone)]">
              {rows.length} {rows.length === 1 ? "memória" : "memórias"} no total
            </p>
          </div>

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, título ou cliente"
            className="w-full md:w-80 border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]"
          />
        </header>

        <div className="mt-10 border border-[color:var(--ink)]/15 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)] border-b border-[color:var(--ink)]/10 bg-[color:var(--ink)]/[0.02]">
              <tr>
                <th className="text-left p-4">Cliente</th>
                <th className="text-left p-4">Memória</th>
                <th className="text-left p-4">Pedido</th>
                <th className="text-left p-4">Data</th>
                <th className="text-right p-4">Kit</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => {
                const profile = r.profiles as { email?: string; full_name?: string } | null;
                const url = `${originUrl()}/m/${r.slug}`;
                return (
                  <tr key={r.id} className="border-b border-[color:var(--ink)]/10 hover:bg-[color:var(--ink)]/[0.015] transition">
                    <td className="p-4">
                      <div className="font-medium">{profile?.full_name || "—"}</div>
                      <div className="text-xs text-[color:var(--stone)]">
                        {profile?.email || r.user_id.slice(0, 8)}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-display text-base">{r.memory_title}</div>
                      <div className="text-xs text-[color:var(--stone)] italic">para {r.recipient_name}</div>
                    </td>
                    <td className="p-4 font-mono text-xs text-[color:var(--stone)]">
                      {r.order_id.slice(0, 8)}
                    </td>
                    <td className="p-4 text-xs">
                      {new Date(r.created_at).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-3">
                        <a
                          href={`/m/${r.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5 hover:opacity-70"
                        >
                          Preview
                        </a>
                        {r.qr_code_url && (
                          <button
                            onClick={() =>
                              downloadMemoryKit({
                                qrDataUrl: r.qr_code_url!,
                                recipientName: r.recipient_name,
                                memoryUrl: url,
                                slug: r.slug,
                              })
                            }
                            className="bg-[color:var(--ink)] text-[color:var(--bone)] px-4 py-2.5 text-[10px] tracking-[0.25em] uppercase hover:opacity-90"
                          >
                            PDF
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-12 text-center text-sm text-[color:var(--stone)]">
                    {rows.length === 0 ? "Nenhuma memória ainda." : "Nenhum resultado para a busca."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
