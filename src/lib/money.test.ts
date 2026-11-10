import { describe, expect, it } from "vitest";
import { parseBRL } from "./money";

describe("parseBRL", () => {
  it("converte formato brasileiro em centavos", () => expect(parseBRL("1.249,90")).toBe(124990));
  it("aceita ponto decimal", () => expect(parseBRL("249.9")).toBe(24990));
  it("rejeita texto inválido", () => expect(parseBRL("abc")).toBeNull());
});
