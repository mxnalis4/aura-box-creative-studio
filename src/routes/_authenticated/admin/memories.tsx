import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import {
  deleteMemoryAdmin,
  listAllMemoriesAdmin,
  updateMemoryAdmin,
} from "@/lib/memories.functions";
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
  const update = useServerFn(updateMemoryAdmin);
  const remove = useServerFn(deleteMemoryAdmin);

  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function reload() {
    try {
      const data = await fetchAll();
      setRows(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
    }
  }
  useEffect(() => { reload(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const filtered = useMemo(() => {
    if (!rows) return [];
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const profile = r.profiles as { email?: string; full_name?: string } | null;
      return (
        r.recipient_name.toLowerCase().includes(q) ||
        r.memory_title.toLowerCase().includes(q) ||
        r.slug.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        (profile?.email?.toLowerCase().includes(q) ?? false) ||
        (profile?.full_name?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [rows, search]);

  async function toggleStatus(r: Row) {
    setBusyId(r.id);
    try {
      await update({ data: { id: r.id, status: r.status === "active" ? "disabled" : "active" } });
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
    } finally {
      setBusyId(null);
    }
  }

  async function onDelete(r: Row) {
    if (!confirm(`Excluir permanentemente "${r.memory_title}"? Esta ação é irreversível.`)) return;
    setBusyId(r.id);
    try {
      await remove({ data: { id: r.id } });
      await reload();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erro");
    } finally {
      setBusyId(null);
    }
  }

  function downloadQrPng(r: Row) {
    if (!r.qr_code_url) return;
    const a = document.createElement("a");
    a.href = r.qr_code_url;
    a.download = `aurabox-qr-${r.slug}.png`;
    a.target = "_blank";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  if (error) return <div className="px-6 py-16 mx-auto max-w-6xl text-sm">{error}</div>;
  if (!rows) return <div className="px-6 py-16 mx-auto max-w-6xl text-sm">Carregando...</div>;

  return (
    <div className="px-6 py-12 mx-auto max-w-6xl">
      <header className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl md:text-6xl leading-none">Memórias <span className="italic">criadas</span></h1>
          <p className="mt-3 text-sm text-[color:var(--stone)]">{rows.length} {rows.length === 1 ? "memória" : "memórias"} no total</p>
        </div>
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por cliente, destinatário, ID ou slug"
          className="w-full md:w-96 border border-[color:var(--ink)]/20 bg-transparent px-4 py-3 text-sm focus:outline-none focus:border-[color:var(--ink)]"
        />
      </header>

      <div className="mt-10 border border-[color:var(--ink)]/15 overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)] border-b border-[color:var(--ink)]/10 bg-[color:var(--ink)]/[0.02]">
            <tr>
              <th className="text-left p-4">Cliente</th>
              <th className="text-left p-4">Memória</th>
              <th className="text-left p-4">Status</th>
              <th className="text-left p-4">Views</th>
              <th className="text-left p-4">Data</th>
              <th className="text-right p-4">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const profile = r.profiles as { email?: string; full_name?: string } | null;
              const url = `${originUrl()}/m/${r.slug}`;
              const isActive = r.status === "active";
              return (
                <tr key={r.id} className="border-b border-[color:var(--ink)]/10 hover:bg-[color:var(--ink)]/[0.015] transition align-top">
                  <td className="p-4">
                    <div className="font-medium">{profile?.full_name || "—"}</div>
                    <div className="text-xs text-[color:var(--stone)]">{profile?.email || r.user_id.slice(0, 8)}</div>
                    <div className="text-[10px] text-[color:var(--stone)] font-mono mt-1">{r.id.slice(0, 8)} · /{r.slug}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-display text-base">{r.memory_title}</div>
                    <div className="text-xs text-[color:var(--stone)] italic">para {r.recipient_name}</div>
                  </td>
                  <td className="p-4">
                    <span className={`inline-block text-[10px] tracking-editorial uppercase px-2 py-1 ${isActive ? "bg-[color:var(--ink)] text-[color:var(--bone)]" : "border border-[color:var(--ink)]/30 text-[color:var(--stone)]"}`}>
                      {isActive ? "Ativa" : "Desativada"}
                    </span>
                  </td>
                  <td className="p-4 text-xs">{r.view_count ?? 0}</td>
                  <td className="p-4 text-xs">{new Date(r.created_at).toLocaleDateString("pt-BR")}</td>
                  <td className="p-4">
                    <div className="flex items-center justify-end gap-3 flex-wrap">
                      <a href={`/m/${r.slug}`} target="_blank" rel="noreferrer" className="text-[10px] tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5 hover:opacity-70">Ver</a>
                      <button onClick={() => setEditing(r)} className="text-[10px] tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5 hover:opacity-70">Editar</button>
                      <button disabled={busyId === r.id} onClick={() => toggleStatus(r)} className="text-[10px] tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5 hover:opacity-70 disabled:opacity-30">
                        {isActive ? "Desativar" : "Reativar"}
                      </button>
                      <button disabled={busyId === r.id} onClick={() => onDelete(r)} className="text-[10px] tracking-editorial uppercase text-red-700 border-b border-red-700 pb-0.5 hover:opacity-70 disabled:opacity-30">
                        Excluir
                      </button>
                      {r.qr_code_url && (
                        <>
                          <button onClick={() => downloadQrPng(r)} className="text-[10px] tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5 hover:opacity-70">QR .png</button>
                          <button onClick={() => downloadMemoryKit({ qrDataUrl: r.qr_code_url!, recipientName: r.recipient_name, memoryUrl: url, slug: r.slug })} className="bg-[color:var(--ink)] text-[color:var(--bone)] px-3 py-1.5 text-[10px] tracking-[0.25em] uppercase hover:opacity-90">Kit PDF</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr><td colSpan={6} className="p-12 text-center text-sm text-[color:var(--stone)]">
                {rows.length === 0 ? "Nenhuma memória ainda." : "Nenhum resultado para a busca."}
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {editing && (
        <EditModal
          row={editing}
          onClose={() => setEditing(null)}
          onSave={async (patch) => {
            setBusyId(editing.id);
            try {
              await update({ data: { id: editing.id, ...patch } });
              setEditing(null);
              await reload();
            } catch (e) {
              setError(e instanceof Error ? e.message : "Erro");
            } finally { setBusyId(null); }
          }}
        />
      )}
    </div>
  );
}

function EditModal({ row, onClose, onSave }: { row: Row; onClose: () => void; onSave: (p: { recipient_name: string; memory_title: string; message?: string }) => Promise<void> }) {
  const [recipient, setRecipient] = useState(row.recipient_name);
  const [title, setTitle] = useState(row.memory_title);
  return (
    <div className="fixed inset-0 z-50 bg-[color:var(--ink)]/40 flex items-center justify-center px-6">
      <div className="bg-[color:var(--bone)] max-w-md w-full p-8 border border-[color:var(--ink)]/15">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Editar memória</div>
        <h2 className="mt-3 font-display text-3xl">{row.memory_title}</h2>
        <div className="mt-6 space-y-4">
          <div>
            <label className="text-[10px] tracking-editorial uppercase">Destinatário</label>
            <input value={recipient} onChange={(e) => setRecipient(e.target.value)} maxLength={100} className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
          </div>
          <div>
            <label className="text-[10px] tracking-editorial uppercase">Título</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className="mt-2 w-full border border-[color:var(--ink)]/20 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[color:var(--ink)]" />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-between">
          <button onClick={onClose} className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">Cancelar</button>
          <button
            onClick={() => onSave({ recipient_name: recipient, memory_title: title })}
            className="bg-[color:var(--ink)] text-[color:var(--bone)] px-5 py-2.5 text-xs tracking-editorial uppercase"
          >Salvar</button>
        </div>
      </div>
    </div>
  );
}
