import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { listMyOrders } from "@/lib/orders.functions";
import { formatBRL } from "@/lib/money";
import { Nav } from "@/components/Nav";

export const Route = createFileRoute("/_authenticated/meus-pedidos/")({
  head: () => ({
    meta: [
      { title: "Meus pedidos — Aura Box" },
      { name: "description", content: "Acompanhe o pagamento e a produção dos seus pedidos Aura Box." },
      { property: "og:title", content: "Meus pedidos — Aura Box" },
      { property: "og:description", content: "Acompanhe o pagamento e a produção dos seus pedidos Aura Box." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MyOrders,
});

export const PAY: Record<string, string> = { awaiting_payment: "Aguardando pagamento", paid: "Pago", refunded: "Estornado", canceled: "Cancelado", failed: "Falhou", expired: "Expirado" };
export const PROD: Record<string, string> = { received: "Recebido", in_production: "Em produção", ready: "Pronto", shipped: "Enviado", delivered: "Entregue", canceled: "Cancelado" };

function MyOrders() {
  const fetch = useServerFn(listMyOrders);
  const q = useQuery({ queryKey: ["my-orders"], queryFn: () => fetch() });
  return (
    <div className="bg-[color:var(--bone)] text-[color:var(--ink)] min-h-screen">
      <Nav />
      <main className="mx-auto max-w-3xl px-6 pt-32 pb-24">
        <h1 className="font-display text-5xl">Meus <span className="italic">pedidos</span></h1>
        {q.isLoading && <p className="mt-8 text-sm">Carregando...</p>}
        {q.error && <p role="alert" className="mt-8 text-sm">Não foi possível carregar seus pedidos.</p>}
        {q.data?.length === 0 && <p className="mt-8 text-[color:var(--stone)]">Você ainda não fez nenhum pedido.</p>}
        <ul className="mt-10 grid gap-4">
          {q.data?.map((o) => (
            <li key={o.id}>
              <Link to="/meus-pedidos/$id" params={{ id: o.id }} className="flex justify-between gap-4 border border-[color:var(--ink)]/15 p-5 hover:border-[color:var(--ink)]">
                <span><span className="font-display text-xl">{o.number}</span><span className="block text-xs text-[color:var(--stone)]">{new Date(o.created_at).toLocaleDateString("pt-BR")} · {PAY[o.payment_status] ?? o.payment_status} · {PROD[o.production_status] ?? o.production_status}</span></span>
                <span>{formatBRL(o.total_cents)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
