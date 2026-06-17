import { createFileRoute, Link } from "@tanstack/react-router";
import { StripeEmbeddedCheckout } from "@/components/StripeEmbeddedCheckout";
import { PaymentTestModeBanner } from "@/components/PaymentTestModeBanner";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

const BOX_PRICES: Record<string, { priceId: string; name: string }> = {
  spicy: { priceId: "spicy_box_unit", name: "Spicy Box" },
  peace: { priceId: "peace_box_unit", name: "Peace Box" },
  gym:   { priceId: "gym_box_unit",   name: "Gym Box"   },
  zen:   { priceId: "zen_box_unit",   name: "Zen Box"   },
};

export const Route = createFileRoute("/checkout/")({
  validateSearch: (s: Record<string, unknown>) => ({
    box: typeof s.box === "string" ? s.box : "spicy",
    memoryId: typeof s.memoryId === "string" ? s.memoryId : undefined,
  }),
  head: () => ({ meta: [{ title: "Checkout — Aura Box" }] }),
  component: CheckoutPage,
});

function CheckoutPage() {
  const { box, memoryId } = Route.useSearch();
  const chosen = BOX_PRICES[box] ?? BOX_PRICES.spicy;
  const [user, setUser] = useState<{ id: string; email?: string } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser({ id: data.user.id, email: data.user.email ?? undefined });
    });
  }, []);

  return (
    <div className="min-h-screen bg-[color:var(--bone)]">
      <PaymentTestModeBanner />
      <header className="mx-auto max-w-6xl px-6 py-8 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl">Aura Box</Link>
        <Link to="/" className="text-[10px] tracking-editorial uppercase border-b border-current pb-1">← Voltar</Link>
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-20 grid md:grid-cols-[1fr_2fr] gap-12">
        <aside>
          <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">— Seu pedido</div>
          <h1 className="mt-4 font-display text-5xl leading-none">{chosen.name}</h1>
          <p className="mt-6 text-sm text-[color:var(--stone)] leading-relaxed">
            Box editorial, embalagem em papel de seda, lacre Aura e Memória digital exclusiva inclusa.
            Entrega para todo o Brasil.
          </p>
          <div className="mt-8 border-t border-[color:var(--stone)]/30 pt-6 flex items-baseline justify-between">
            <span className="text-xs tracking-editorial uppercase">Total</span>
            <span className="font-display text-3xl">R$ 330,00</span>
          </div>
        </aside>
        <section className="bg-white rounded-sm shadow-sm p-2 md:p-4">
          <StripeEmbeddedCheckout
            priceId={chosen.priceId}
            userId={user?.id}
            customerEmail={user?.email}
            memoryId={memoryId}
          />
        </section>
      </main>
    </div>
  );
}
