import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  createProductUpload,
  deleteProduct,
  listProductsAdmin,
  reorderProducts,
  saveProduct,
  type Product,
  type ProductInput,
} from "@/lib/products.functions";
import { formatBRL, parseBRL } from "@/lib/money";

export const Route = createFileRoute("/_authenticated/admin/products")({
  head: () => ({ meta: [{ title: "Admin — Produtos" }, { name: "robots", content: "noindex" }] }),
  component: ProductsPage,
});

const STATUS: Record<string, string> = { active: "Ativo", inactive: "Inativo", sold_out: "Esgotado" };
const input =
  "mt-1 w-full border border-[color:var(--ink)]/20 bg-transparent px-3 py-2 text-sm focus:outline-none focus:border-[color:var(--ink)]";
const btn = "text-[10px] tracking-editorial uppercase border border-[color:var(--ink)]/30 px-3 py-2 hover:bg-[color:var(--ink)] hover:text-[color:var(--bone)] transition disabled:opacity-40";

function emptyForm(order: number): ProductInput {
  return {
    slug: "", name: "", short_description: "", description: "", price_cents: 0, promo_price_cents: null,
    category: "", main_image: null, gallery: [], stock: 0, weight_grams: 0, length_cm: 0, width_cm: 0,
    height_cm: 0, status: "inactive", contents: "", sort_order: order,
  };
}

function toInput(p: Product): ProductInput {
  return {
    id: p.id, slug: p.slug, name: p.name, short_description: p.short_description, description: p.description,
    price_cents: p.price_cents, promo_price_cents: p.promo_price_cents, category: p.category, main_image: p.main_image,
    gallery: Array.isArray(p.gallery) ? (p.gallery as string[]) : [], stock: p.stock, weight_grams: p.weight_grams,
    length_cm: Number(p.length_cm), width_cm: Number(p.width_cm), height_cm: Number(p.height_cm),
    status: p.status as ProductInput["status"], contents: p.contents, sort_order: p.sort_order,
  };
}

function ProductsPage() {
  const fetchAll = useServerFn(listProductsAdmin);
  const save = useServerFn(saveProduct);
  const remove = useServerFn(deleteProduct);
  const reorder = useServerFn(reorderProducts);
  const [rows, setRows] = useState<Product[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState<ProductInput | null>(null);

  const queryClient = useQueryClient();
  async function reload() {
    queryClient.invalidateQueries({ queryKey: ["catalog"] });
    try { setRows(await fetchAll()); } catch (e) { setError(e instanceof Error ? e.message : "Erro"); }
  }
  useEffect(() => { reload(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (rows ?? []).filter((p) =>
      (filter === "all" || p.status === filter) &&
      (!q || p.name.toLowerCase().includes(q) || (p.category ?? "").toLowerCase().includes(q)));
  }, [rows, search, filter]);

  const [notice, setNotice] = useState<string | null>(null);
  async function run(fn: () => Promise<unknown>) {
    setNotice(null);
    try { await fn(); } catch (e) { setNotice(e instanceof Error ? e.message : "Não foi possível concluir."); }
    reload();
  }
  async function move(id: string, dir: -1 | 1) {
    if (!rows) return;
    const ids = rows.map((r) => r.id);
    const i = ids.indexOf(id), j = i + dir;
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]];
    setRows(ids.map((x) => rows.find((r) => r.id === x)!));
    await run(() => reorder({ data: { ids } }));
  }

  async function setStatus(p: Product, status: ProductInput["status"]) {
    const { created_at: _c, updated_at: _u, ...rest } = p;
    await run(() => save({ data: { ...toInput(rest as unknown as Product), status } }));
  }

  if (error) return <div className="px-6 py-16 mx-auto max-w-6xl text-sm">{error}</div>;

  return (
    <div className="px-6 py-12 mx-auto max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-5xl md:text-6xl leading-none">Produ<span className="italic">tos</span></h1>
          <p className="mt-3 text-sm text-[color:var(--stone)]">Somente produtos ativos ou esgotados aparecem na loja.</p>
        </div>
        <button className={btn} onClick={() => setEditing(emptyForm((rows?.length ?? 0) + 1))}>+ Novo produto</button>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <input className={`${input} max-w-xs`} placeholder="Pesquisar nome ou categoria" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={`${input} max-w-[180px]`} value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">Todos</option>
          <option value="active">Ativos</option>
          <option value="inactive">Inativos</option>
          <option value="sold_out">Esgotados</option>
        </select>
      </div>

      {notice && <p role="alert" className="mt-6 text-sm border border-[color:var(--ink)]/30 px-4 py-3">{notice}</p>}
      {!rows ? <p className="mt-10 text-sm">Carregando...</p> : (
        <ul className="mt-8 divide-y divide-[color:var(--ink)]/10 border-y border-[color:var(--ink)]/10">
          {filtered.map((p) => (
            <li key={p.id} className="py-4 flex flex-wrap items-center gap-4">
              <div className="w-16 h-20 bg-[color:var(--ink)]/5 overflow-hidden shrink-0">
                {p.main_image && <img src={p.main_image} alt={p.name} className="w-full h-full object-cover" />}
              </div>
              <div className="flex-1 min-w-[180px]">
                <div className="font-display text-2xl">{p.name}</div>
                <div className="text-xs text-[color:var(--stone)]">
                  {p.category || "Sem categoria"} · {formatBRL(p.promo_price_cents ?? p.price_cents)}
                  {p.promo_price_cents !== null && <s className="ml-2">{formatBRL(p.price_cents)}</s>} · Estoque {p.stock}
                </div>
              </div>
              <span className="text-[10px] tracking-editorial uppercase border border-current px-2 py-1">{STATUS[p.status]}</span>
              <div className="flex flex-wrap gap-2">
                <button className={btn} aria-label="Subir" onClick={() => move(p.id, -1)}>↑</button>
                <button className={btn} aria-label="Descer" onClick={() => move(p.id, 1)}>↓</button>
                <button className={btn} onClick={() => setStatus(p, p.status === "active" ? "inactive" : "active")}>
                  {p.status === "active" ? "Desativar" : "Ativar"}
                </button>
                <button className={btn} onClick={() => setEditing(toInput(p))}>Editar</button>
                <button className={btn} onClick={async () => {
                  if (!confirm(`Excluir "${p.name}"? Esta ação não pode ser desfeita.`)) return;
                  await run(() => remove({ data: { id: p.id } }));
                }}>Excluir</button>
              </div>
            </li>
          ))}
          {filtered.length === 0 && <li className="py-10 text-sm text-[color:var(--stone)]">Nenhum produto encontrado.</li>}
        </ul>
      )}

      {editing && (
        <ProductEditor
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={async (f) => { await save({ data: f }); setEditing(null); reload(); }}
        />
      )}
    </div>
  );
}

function ProductEditor({ initial, onClose, onSave }: { initial: ProductInput; onClose: () => void; onSave: (f: ProductInput) => Promise<void> }) {
  const upload = useServerFn(createProductUpload);
  const [f, setF] = useState<ProductInput>({
    ...initial,
    short_description: initial.short_description ?? "",
    description: initial.description ?? "",
    category: initial.category ?? "",
    contents: initial.contents ?? "",
  });
  const [price, setPrice] = useState(initial.price_cents ? (initial.price_cents / 100).toFixed(2).replace(".", ",") : "");
  const [promo, setPromo] = useState(initial.promo_price_cents !== null ? (initial.promo_price_cents / 100).toFixed(2).replace(".", ",") : "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const set = <K extends keyof ProductInput>(k: K, v: ProductInput[K]) => setF((s) => ({ ...s, [k]: v }));

  async function uploadFile(file: File): Promise<string> {
    const t = await upload({ data: { filename: file.name } });
    const { error } = await supabase.storage.from("product-images").uploadToSignedUrl(t.path, t.token, file, { contentType: file.type });
    if (error) throw new Error("Falha ao enviar imagem.");
    return t.publicUrl;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const p = parseBRL(price), pr = promo.trim() ? parseBRL(promo) : null;
    if (p === null) return setMsg("Preço inválido.");
    if (promo.trim() && pr === null) return setMsg("Preço promocional inválido.");
    setBusy(true);
    try {
      await onSave({
        ...f, price_cents: p, promo_price_cents: pr,
        short_description: f.short_description || null, description: f.description || null,
        category: f.category || null, contents: f.contents || null,
      });
    } catch (err) { setMsg(err instanceof Error ? err.message : "Erro ao salvar."); }
    setBusy(false);
  }

  const num = (k: keyof ProductInput, label: string, step = "1") => (
    <label className="text-xs">{label}
      <input type="number" min={0} step={step} className={input} value={String(f[k] ?? 0)} onChange={(e) => set(k, Number(e.target.value) as never)} />
    </label>
  );

  return (
    <div data-lenis-prevent className="fixed inset-0 z-50 bg-[color:var(--ink)]/40 overflow-y-auto overscroll-contain" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="relative mx-auto my-10 max-w-3xl bg-[color:var(--bone)] p-6 md:p-10">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-4xl">{initial.id ? "Editar" : "Novo"} <span className="italic">produto</span></h2>
          <button type="button" onClick={onClose} className="text-xs uppercase tracking-editorial">Fechar ✕</button>
        </div>

        {preview ? (
          <div className="mt-8 grid md:grid-cols-2 gap-8">
            <div className="aspect-[4/5] bg-[color:var(--ink)]/5">{f.main_image && <img src={f.main_image} alt="" className="w-full h-full object-cover" />}</div>
            <div>
              <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">{f.category}</div>
              <h3 className="mt-2 font-display text-5xl">{f.name || "Sem nome"}</h3>
              <p className="mt-4 text-sm">{f.short_description}</p>
              <p className="mt-4 font-display text-3xl">{formatBRL(parseBRL(promo) ?? parseBRL(price) ?? 0)}
                {parseBRL(promo) !== null && <s className="ml-3 text-base text-[color:var(--stone)]">{formatBRL(parseBRL(price) ?? 0)}</s>}</p>
              <p className="mt-6 text-sm whitespace-pre-line">{f.description}</p>
              {f.contents && <p className="mt-6 text-xs whitespace-pre-line text-[color:var(--stone)]">{f.contents}</p>}
            </div>
          </div>
        ) : (
          <div className="mt-8 grid md:grid-cols-2 gap-4">
            <label className="text-xs">Nome<input required className={input} value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
            <label className="text-xs">Identificador (endereço)<input required className={input} value={f.slug} placeholder="spicy-box" onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} /></label>
            <label className="text-xs md:col-span-2">Legenda / descrição curta<input className={input} value={f.short_description ?? ""} onChange={(e) => set("short_description", e.target.value)} /></label>
            <label className="text-xs md:col-span-2">Descrição completa<textarea rows={4} className={input} value={f.description ?? ""} onChange={(e) => set("description", e.target.value)} /></label>
            <label className="text-xs">Preço de venda (R$)<input required inputMode="decimal" className={input} value={price} placeholder="249,90" onChange={(e) => setPrice(e.target.value)} /></label>
            <label className="text-xs">Preço promocional (opcional)<input inputMode="decimal" className={input} value={promo} onChange={(e) => setPromo(e.target.value)} /></label>
            <label className="text-xs">Categoria<input className={input} value={f.category ?? ""} onChange={(e) => set("category", e.target.value)} /></label>
            <label className="text-xs">Status
              <select className={input} value={f.status} onChange={(e) => set("status", e.target.value as ProductInput["status"])}>
                <option value="active">Ativo</option><option value="inactive">Inativo</option><option value="sold_out">Esgotado</option>
              </select>
            </label>
            {num("stock", "Estoque")}
            {num("weight_grams", "Peso (gramas)")}
            {num("length_cm", "Comprimento (cm)", "0.1")}
            {num("width_cm", "Largura (cm)", "0.1")}
            {num("height_cm", "Altura (cm)", "0.1")}
            <label className="text-xs md:col-span-2">Conteúdo da box<textarea rows={3} className={input} value={f.contents ?? ""} onChange={(e) => set("contents", e.target.value)} /></label>

            <div className="text-xs md:col-span-2">Foto principal
              <div className="mt-2 flex items-center gap-4">
                {f.main_image && <img src={f.main_image} alt="" className="w-20 h-24 object-cover" />}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async (e) => {
                  const file = e.target.files?.[0]; if (!file) return;
                  setBusy(true); try { set("main_image", await uploadFile(file)); } catch (err) { setMsg(String(err)); } setBusy(false);
                }} />
              </div>
            </div>
            <div className="text-xs md:col-span-2">Galeria
              <div className="mt-2 flex flex-wrap gap-3">
                {f.gallery.map((g, i) => (
                  <div key={g} className="relative">
                    <img src={g} alt="" className="w-20 h-24 object-cover" />
                    <button type="button" aria-label="Remover foto" className="absolute -top-2 -right-2 bg-[color:var(--ink)] text-[color:var(--bone)] w-5 h-5 text-[10px]"
                      onClick={() => set("gallery", f.gallery.filter((_, j) => j !== i))}>✕</button>
                  </div>
                ))}
              </div>
              <input className="mt-2" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={async (e) => {
                const files = Array.from(e.target.files ?? []); if (!files.length) return;
                setBusy(true);
                try { const urls = await Promise.all(files.map(uploadFile)); setF((s) => ({ ...s, gallery: [...s.gallery, ...urls] })); }
                catch (err) { setMsg(String(err)); }
                setBusy(false);
              }} />
            </div>
          </div>
        )}

        {msg && <p className="mt-6 text-sm">{msg}</p>}
        <div className="mt-8 flex flex-wrap gap-3 justify-end">
          <button type="button" className={btn} onClick={() => setPreview((v) => !v)}>{preview ? "Voltar à edição" : "Pré-visualizar"}</button>
          <button type="submit" className={btn} disabled={busy}>{busy ? "Salvando..." : "Salvar"}</button>
        </div>
      </form>
    </div>
  );
}
