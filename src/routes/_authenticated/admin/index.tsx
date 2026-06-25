import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { getAdminDashboardStats } from "@/lib/memories.functions";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({ meta: [{ title: "Admin — Dashboard" }] }),
  component: DashboardPage,
});

type Stats = Awaited<ReturnType<typeof getAdminDashboardStats>>;

function Card({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
  return (
    <div className="border border-[color:var(--ink)]/15 p-6">
      <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">{label}</div>
      <div className="mt-3 font-display text-5xl leading-none">{value}</div>
      {sub && <div className="mt-2 text-xs text-[color:var(--stone)]">{sub}</div>}
    </div>
  );
}

function DashboardPage() {
  const fetchStats = useServerFn(getAdminDashboardStats);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats().then(setStats).catch((e) => setError(e instanceof Error ? e.message : "Erro"));
  }, [fetchStats]);

  if (error) return <div className="px-6 py-16 mx-auto max-w-6xl text-sm">{error}</div>;
  if (!stats) return <div className="px-6 py-16 mx-auto max-w-6xl text-sm">Carregando...</div>;

  return (
    <div className="px-6 py-12 mx-auto max-w-6xl">
      <h1 className="font-display text-5xl md:text-6xl leading-none">Visão <span className="italic">geral</span></h1>
      <p className="mt-3 text-sm text-[color:var(--stone)]">Métricas das Aura Memories e pedidos vinculados.</p>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card label="Memórias criadas" value={stats.total} />
        <Card label="Páginas ativas" value={stats.active} />
        <Card label="Páginas desativadas" value={stats.disabled} />
        <Card label="Total de visualizações" value={stats.totalViews} sub="Soma de aberturas únicas por sessão" />
        <Card label="Pedidos com memória" value={stats.linkedOrders} sub={`de ${stats.totalOrders} pedidos totais`} />
        <Card label="Taxa de ativação" value={stats.totalOrders ? `${Math.round((stats.linkedOrders / stats.totalOrders) * 100)}%` : "—"} />
      </div>
    </div>
  );
}
