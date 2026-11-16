import { describe, it, expect } from "vitest";
import { priceOrder } from "./order-pricing";
const p = { id: "a", name: "Spicy", slug: "spicy", price_cents: 20000, promo_price_cents: 18000, stock: 3, status: "active" };
describe("priceOrder", () => {
  it("usa o preço promocional do banco e soma o frete", () => {
    expect(priceOrder([{ productId: "a", quantity: 2 }], [p], 2500).total_cents).toBe(38500);
  });
  it("recusa quantidade acima do estoque", () => {
    expect(() => priceOrder([{ productId: "a", quantity: 4 }], [p], 0)).toThrow(/Estoque/);
  });
  it("recusa produto inativo", () => {
    expect(() => priceOrder([{ productId: "a", quantity: 1 }], [{ ...p, status: "inactive" }], 0)).toThrow();
  });
  it("recusa produto sem preço", () => {
    expect(() => priceOrder([{ productId: "a", quantity: 1 }], [{ ...p, price_cents: 0, promo_price_cents: null }], 0)).toThrow();
  });
});
