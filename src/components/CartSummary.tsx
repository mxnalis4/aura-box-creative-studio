import { formatBRL } from "@/lib/money";
import type { CartLine } from "@/lib/cart";

export function CartSummary({ lines }: { lines: CartLine[] }) {
  const subtotal = lines.reduce((n, l) => n + l.totalCents, 0);
  return (
    <aside className="border border-[color:var(--ink)]/15 p-6">
      <div className="text-[10px] tracking-editorial uppercase text-[color:var(--stone)]">— Resumo</div>
      <ul className="mt-4 space-y-2 text-sm">
        {lines.map((l) => (
          <li key={l.product.id} className="flex justify-between gap-4">
            <span>{l.quantity}× {l.product.name}</span>
            <span>{formatBRL(l.totalCents)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-4 pt-4 border-t border-[color:var(--ink)]/15 flex justify-between text-sm">
        <span>Frete</span><span className="text-[color:var(--stone)]">Calculado no endereço</span>
      </div>
      <div className="mt-3 flex justify-between font-display text-2xl">
        <span>Subtotal</span><span>{formatBRL(subtotal)}</span>
      </div>
    </aside>
  );
}
