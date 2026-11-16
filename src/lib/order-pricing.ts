export type PricingProduct = { id: string; name: string; slug: string; price_cents: number; promo_price_cents: number | null; stock: number; status: string };
export type PricedLine = { product_id: string; product_name: string; product_slug: string; unit_cents: number; quantity: number; total_cents: number };

/** Calcula o pedido só com dados do banco. Lança erro em produto inválido, inativo, sem preço ou sem estoque. */
export function priceOrder(items: { productId: string; quantity: number }[], products: PricingProduct[], shippingCents: number) {
  if (items.length === 0) throw new Error("Carrinho vazio.");
  const lines: PricedLine[] = items.map((i) => {
    const p = products.find((x) => x.id === i.productId);
    if (!p || p.status !== "active" || p.price_cents <= 0) throw new Error("Um produto do carrinho não está mais disponível.");
    if (!Number.isInteger(i.quantity) || i.quantity < 1 || i.quantity > 10) throw new Error("Quantidade inválida.");
    if (i.quantity > p.stock) throw new Error(`Estoque insuficiente para ${p.name}.`);
    const unit = p.promo_price_cents !== null && p.promo_price_cents < p.price_cents ? p.promo_price_cents : p.price_cents;
    return { product_id: p.id, product_name: p.name, product_slug: p.slug, unit_cents: unit, quantity: i.quantity, total_cents: unit * i.quantity };
  });
  const subtotal = lines.reduce((s, l) => s + l.total_cents, 0);
  return { lines, subtotal_cents: subtotal, shipping_cents: shippingCents, total_cents: subtotal + shippingCents };
}

export const PAYMENT_LABEL: Record<string, string> = { awaiting_payment: "Aguardando pagamento", paid: "Pago", failed: "Falhou", refunded: "Estornado", canceled: "Cancelado" };
export const PRODUCTION_LABEL: Record<string, string> = { received: "Recebido", in_production: "Em produção", ready: "Pronto", shipped: "Enviado", delivered: "Entregue", canceled: "Cancelado" };
