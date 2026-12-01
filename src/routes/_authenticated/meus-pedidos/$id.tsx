import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getMyOrder } from "@/lib/orders.functions";
import { formatBRL } from "@/lib/money";
import { Nav } from "@/components/Nav";
import { PAY, PROD } from "./index";

export const Route = createFileRoute("/_authenticated/meus-pedidos/$id")({
  head: () => ({
    meta: [
      { title: "Detalhes do pedido — Aura Box" },
      { name: "description", content: "Itens, entrega e andamento do seu pedido Aura Box." },
      { property: "og:title", content: "Detalhes do pedido — Aura Box" },
      { property: "og:description", content: "Itens, entrega e andamento do seu pedido Aura Box." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderDetail,
});

function OrderDetail() {
  const { id } = Route.useParams();
  const fetch = useServerFn(getMyOrder);
  const q = useQuery({ queryKey: ["my-order", id], queryFn: () => fetch({ data: { id } }) });
  const o = q.data;
  return (
    <div className="bg-[color:var(--bone)] text-[color:var(--ink)] min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <Link to="/meus-pedidos" className="text-xs tracking-editorial uppercase border-b border-current pb-1">← Meus pedidos</Link>
        {q.isLoading && <p className="mt-8 text-sm">Carregando...</p>}
        {q.error && <p role="alert" className="mt-8 text-sm">Pedido não encontrado.</p>}
        {o && (
          <>
            <h1 className="mt-8 font-display text-5xl">Pedido <span className="italic">{o.number}</span></h1>
            <p className="mt-4 text-sm">{PAY[o.payment_status] ?? o.payment_status} · {PROD[o.production_status] ?? o.production_status}</p>
            {o.payment_status === "awaiting_payment" && <p role="status" className="mt-6 border border-[color:var(--ink)]/20 p-4 text-sm">Seu pedido foi registrado. Nada foi cobrado ainda — entraremos em contato sobre o pagamento.</p>}
            <ul className="mt-10 grid gap-3">
              {o.shop_order_items.map((it) => (
                <li key={it.id} className="flex justify-between border-b border-[color:var(--ink)]/10 pb-3"><span>{it.quantity}× {it.product_name}</span><span>{formatBRL(it.total_cents)}</span></li>
              ))}
            </ul>
            <dl className="mt-6 grid gap-2 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatBRL(o.subtotal_cents)}</dd></div>
              <div className="flex justify-between"><dt>Entrega ({o.shipping_name})</dt><dd>{o.shipping_cents === 0 ? "Grátis" : formatBRL(o.shipping_cents)}</dd></div>
              <div className="flex justify-between font-display text-xl"><dt>Total</dt><dd>{formatBRL(o.total_cents)}</dd></div>
            </dl>
            {o.tracking_code && <p className="mt-6 text-sm">Rastreio: {o.tracking_code}</p>}
            {o.gift_message && <p className="mt-6 text-sm italic">“{o.gift_message}”</p>}
          </>
        )}
      </main>
    </div>
  );
}
