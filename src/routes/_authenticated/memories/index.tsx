import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import {
  getMyOrdersAndMemories,
  createSimulatedOrder,
} from "@/lib/memories.functions";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/memories/")({
  head: () => ({ meta: [{ title: "Minhas memórias — Aura Box" }] }),
  component: MyMemoriesPage,
});

type Data = Awaited<ReturnType<typeof getMyOrdersAndMemories>>;

function MyMemoriesPage() {
  const fetchData = useServerFn(getMyOrdersAndMemories);
  const simulate = useServerFn(createSimulatedOrder);
  const navigate = useNavigate();
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const d = await fetchData();
    setData(d);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function onSimulate(boxType: string) {
    await simulate({ data: { boxType } });
    await load();
  }

  async function onLogout() {
    await supabase.auth.signOut();
    navigate({ to: "/" });
  }

  if (loading || !data) {
    return <div className="min-h-screen flex items-center justify-center text-sm text-[color:var(--stone)]">Carregando...</div>;
  }

  const memoriesByOrder = new Map(data.memories.map((m) => [m.order_id, m]));
  const ordersWithoutMemory = data.orders.filter((o) => !memoriesByOrder.has(o.id));

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)] px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">← Início</Link>
          <button onClick={onLogout} className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">
            Sair
          </button>
        </div>
        <h1 className="mt-8 font-display text-6xl leading-none">Minhas <span className="font-light">memórias</span></h1>

        {ordersWithoutMemory.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">Pedidos sem memória</h2>
            <div className="mt-4 space-y-3">
              {ordersWithoutMemory.map((o) => (
                <div key={o.id} className="border border-[color:var(--ink)]/15 p-5 flex items-center justify-between">
                  <div>
                    <div className="font-display text-xl">{o.box_type}</div>
                    <div className="text-xs text-[color:var(--stone)]">{new Date(o.created_at).toLocaleDateString()}</div>
                  </div>
                  <Link
                    to="/_authenticated/memories/new"
                    search={{ orderId: o.id }}
                    className="text-xs tracking-editorial uppercase bg-[color:var(--ink)] text-[color:var(--bone)] px-5 py-3"
                  >
                    Criar memória
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-12">
          <h2 className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">Memórias criadas</h2>
          {data.memories.length === 0 ? (
            <p className="mt-4 text-sm text-[color:var(--stone)]">Você ainda não criou nenhuma memória.</p>
          ) : (
            <div className="mt-4 grid sm:grid-cols-2 gap-4">
              {data.memories.map((m) => (
                <div key={m.id} className="border border-[color:var(--ink)]/15 p-5">
                  <div className="font-display text-xl">{m.memory_title}</div>
                  <div className="text-xs text-[color:var(--stone)] mt-1">Para {m.recipient_name}</div>
                  <div className="mt-4 flex items-center gap-3">
                    <a href={`/m/${m.slug}`} target="_blank" rel="noreferrer" className="text-xs tracking-editorial uppercase border-b border-[color:var(--ink)] pb-0.5">
                      Ver memória
                    </a>
                    {m.qr_code_url && (
                      <a href={m.qr_code_url} download={`aura-${m.slug}.png`} className="text-xs tracking-editorial uppercase opacity-70 hover:opacity-100">
                        Baixar QR
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="mt-16 border-t border-[color:var(--ink)]/10 pt-10">
          <h2 className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">Não tem pedido? (modo de teste)</h2>
          <p className="mt-2 text-sm text-[color:var(--stone)]">Cada Aura Box adquirida desbloqueia uma memória. Por enquanto, simule uma compra:</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {["Spicy Box", "Peace Box", "Gym Box", "Zen Box"].map((b) => (
              <button
                key={b}
                onClick={() => onSimulate(b)}
                className="text-xs tracking-editorial uppercase border border-[color:var(--ink)] px-4 py-3 hover:bg-[color:var(--ink)] hover:text-[color:var(--bone)] transition"
              >
                Simular {b}
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
