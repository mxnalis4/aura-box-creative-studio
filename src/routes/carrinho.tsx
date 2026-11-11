import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Nav } from "@/components/Nav";
import { CartSummary } from "@/components/CartSummary";
import { catalogQuery } from "@/lib/catalog";
import { cart, resolveCart, useCart } from "@/lib/cart";
import { formatBRL } from "@/lib/money";

export const Route = createFileRoute("/carrinho")({
  head: () => ({
    meta: [
      { title: "Carrinho — Aura Box" },
      { name: "description", content: "Revise as boxes escolhidas antes de finalizar o pedido." },
      { property: "og:title", content: "Carrinho — Aura Box" },
      { property: "og:description", content: "Revise as boxes escolhidas antes de finalizar o pedido." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  errorComponent: ({ error }) => <div role="alert" className="p-10">{error instanceof Error ? error.message : "Erro ao carregar."}</div>,
  notFoundComponent: () => <div className="p-10">Página não encontrada.</div>,
  component: CartPage,
});

function CartPage() {
  const { data: catalog } = useSuspenseQuery(catalogQuery);
  const lines = resolveCart(useCart(), catalog);
  return (
    <div className="bg-[color:var(--bone)] text-[color:var(--ink)] min-h-screen">
      <Nav />
      <main className="mx-auto max-w-5xl px-6 pt-32 pb-24">
        <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Carrinho</div>
        <h1 className="mt-4 font-display text-5xl md:text-6xl">Suas <span className="italic">auras</span></h1>
        {lines.length === 0 ? (
          <div className="mt-12">
            <p className="text-[color:var(--stone)]">Seu carrinho está vazio.</p>
            <Link to="/" hash="boxes" className="mt-6 inline-block text-xs tracking-editorial uppercase border-b border-current pb-1">Ver a coleção →</Link>
          </div>
        ) : (
          <div className="mt-12 grid md:grid-cols-[1fr_340px] gap-10 items-start">
            <ul className="divide-y divide-[color:var(--ink)]/10">
              {lines.map((l) => (
                <li key={l.product.id} className="py-6 flex gap-5 items-center">
                  {l.product.main_image && <img src={l.product.main_image} alt={l.product.name} className="w-20 h-24 object-cover" />}
                  <div className="flex-1">
                    <div className="font-display text-2xl">{l.product.name}</div>
                    <div className="text-sm text-[color:var(--stone)]">{formatBRL(l.unitCents)} cada</div>
                    <div className="mt-3 flex items-center gap-3 text-sm">
                      <button aria-label="Diminuir" className="w-8 h-8 border border-[color:var(--ink)]/30" onClick={() => cart.set(l.product.id, l.quantity - 1)}>−</button>
                      <span aria-label="Quantidade">{l.quantity}</span>
                      <button aria-label="Aumentar" className="w-8 h-8 border border-[color:var(--ink)]/30 disabled:opacity-30" disabled={l.quantity >= Math.min(10, l.product.stock)} onClick={() => cart.set(l.product.id, l.quantity + 1)}>+</button>
                      <button className="ml-4 text-[10px] tracking-editorial uppercase opacity-60 hover:opacity-100" onClick={() => cart.set(l.product.id, 0)}>Remover</button>
                    </div>
                  </div>
                  <div className="font-display text-xl">{formatBRL(l.totalCents)}</div>
                </li>
              ))}
            </ul>
            <div>
              <CartSummary lines={lines} />
              <Link to="/checkout" className="mt-4 block text-center bg-[color:var(--ink)] text-[color:var(--bone)] px-8 py-4 text-xs tracking-editorial uppercase hover:opacity-90">
                Finalizar compra →
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
