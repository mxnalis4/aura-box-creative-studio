import { useSyncExternalStore } from "react";

export type CartItem = { productId: string; quantity: number };
export type CatalogEntry = { id: string; name: string; price_cents: number; promo_price_cents: number | null; stock: number; status: string; main_image: string | null };
export type CartLine = { product: CatalogEntry; quantity: number; unitCents: number; totalCents: number };

const KEY = "aura-cart-v1";
const MAX_QTY = 10;
let listeners: (() => void)[] = [];
let cache: CartItem[] | null = null;

function read(): CartItem[] {
  if (typeof window === "undefined") return [];
  if (cache) return cache;
  try { cache = JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { cache = []; }
  return cache!;
}
function write(items: CartItem[]) {
  cache = items;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

export function addItem(items: CartItem[], productId: string, qty = 1): CartItem[] {
  const found = items.find((i) => i.productId === productId);
  if (found) return items.map((i) => i.productId === productId ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + qty) } : i);
  return [...items, { productId, quantity: Math.min(MAX_QTY, Math.max(1, qty)) }];
}
export function setQty(items: CartItem[], productId: string, qty: number): CartItem[] {
  if (qty <= 0) return items.filter((i) => i.productId !== productId);
  return items.map((i) => i.productId === productId ? { ...i, quantity: Math.min(MAX_QTY, qty) } : i);
}
export function unitPrice(p: CatalogEntry) {
  return p.promo_price_cents !== null && p.promo_price_cents < p.price_cents ? p.promo_price_cents : p.price_cents;
}
/** Junta o carrinho ao catálogo atual: itens excluídos, inativos ou esgotados saem. */
export function resolveCart(items: CartItem[], catalog: CatalogEntry[]): CartLine[] {
  return items.flatMap((i) => {
    const product = catalog.find((p) => p.id === i.productId);
    if (!product || product.status !== "active" || product.stock <= 0 || product.price_cents <= 0) return [];
    const quantity = Math.min(i.quantity, product.stock);
    const unitCents = unitPrice(product);
    return [{ product, quantity, unitCents, totalCents: unitCents * quantity }];
  });
}

export const cart = {
  add: (id: string, qty = 1) => write(addItem(read(), id, qty)),
  set: (id: string, qty: number) => write(setQty(read(), id, qty)),
  clear: () => write([]),
};
const EMPTY: CartItem[] = [];
export function useCart(): CartItem[] {
  return useSyncExternalStore(
    (l) => { listeners.push(l); return () => { listeners = listeners.filter((x) => x !== l); }; },
    read,
    () => EMPTY,
  );
}
