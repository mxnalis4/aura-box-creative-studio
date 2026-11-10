import { createFileRoute, Link, Outlet, redirect, useLocation } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const user = (context as { user?: { id: string } }).user;
    const { data: isAdmin } = user
      ? await supabase.rpc("has_role", { _user_id: user.id, _role: "admin" })
      : { data: false };
    if (!isAdmin) throw redirect({ to: "/admin-login" });
  },
  head: () => ({ meta: [{ title: "Admin — Aura Box" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  const { pathname } = useLocation();
  const tab = (href: string, label: string) => {
    const active = pathname === href || (href !== "/_authenticated/admin" && pathname.startsWith(href));
    return (
      <Link
        to={href}
        className={`text-xs tracking-editorial uppercase pb-1 border-b transition ${active ? "border-[color:var(--ink)] opacity-100" : "border-transparent opacity-50 hover:opacity-100"}`}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-[color:var(--bone)] text-[color:var(--ink)]">
      <div className="px-6 pt-10 mx-auto max-w-6xl">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-xs tracking-editorial uppercase opacity-60 hover:opacity-100">← Início</Link>
          <div className="text-xs tracking-editorial uppercase text-[color:var(--stone)]">— Admin</div>
        </div>
        <nav className="mt-8 flex items-center gap-8 border-b border-[color:var(--ink)]/10 pb-3">
          {tab("/_authenticated/admin", "Dashboard")}
          {tab("/_authenticated/admin/products", "Produtos")}
          {tab("/_authenticated/admin/memories", "Memórias")}
        </nav>
      </div>
      <Outlet />
    </div>
  );
}
