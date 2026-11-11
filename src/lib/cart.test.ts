import { describe, it, expect } from "vitest";
import { addItem, setQty, resolveCart, type CatalogEntry } from "./cart";

const p = (o: Partial<CatalogEntry>): CatalogEntry => ({ id: "a", name: "Spicy", price_cents: 25000, promo_price_cents: null, stock: 5, status: "active", main_image: null, ...o });

describe("carrinho", () => {
  it("soma quantidade ao adicionar o mesmo produto", () => {
    expect(addItem(addItem([], "a"), "a", 2)).toEqual([{ productId: "a", quantity: 3 }]);
  });
  it("calcula total com preço e quantidade", () => {
    const [line] = resolveCart([{ productId: "a", quantity: 2 }], [p({})]);
    expect(line.totalCents).toBe(50000);
  });
  it("usa o preço promocional quando menor", () => {
    const [line] = resolveCart([{ productId: "a", quantity: 1 }], [p({ promo_price_cents: 19900 })]);
    expect(line.unitCents).toBe(19900);
  });
  it("remove produto excluído ou desativado", () => {
    expect(resolveCart([{ productId: "a", quantity: 1 }], [])).toEqual([]);
    expect(resolveCart([{ productId: "a", quantity: 1 }], [p({ status: "inactive" })])).toEqual([]);
  });
  it("limita a quantidade ao estoque", () => {
    expect(resolveCart([{ productId: "a", quantity: 9 }], [p({ stock: 2 })])[0].quantity).toBe(2);
  });
  it("quantidade zero tira do carrinho", () => {
    expect(setQty([{ productId: "a", quantity: 1 }], "a", 0)).toEqual([]);
  });
});
