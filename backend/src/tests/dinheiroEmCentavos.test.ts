import { describe, expect, it } from "vitest";
import { convertCentsToDecimalPrice, parseDecimalPriceToCents } from "../utils/dinheiroEmCentavos";

describe("dinheiro em centavos", () => {
  it("converte texto decimal em centavos inteiros", () => {
    expect(parseDecimalPriceToCents("19.90")).toBe(1990);
    expect(parseDecimalPriceToCents("0.1")).toBe(10);
    expect(parseDecimalPriceToCents("7")).toBe(700);
  });

  it("recusa formatos inválidos", () => {
    expect(parseDecimalPriceToCents("1.999")).toBeNull();
    expect(parseDecimalPriceToCents("-1")).toBeNull();
    expect(parseDecimalPriceToCents("abc")).toBeNull();
    expect(parseDecimalPriceToCents(0.1 + 0.2)).toBeNull();
  });

  it("formata centavos como texto decimal, inclusive valores grandes", () => {
    expect(convertCentsToDecimalPrice(30)).toBe("0.30");
    expect(convertCentsToDecimalPrice("4530")).toBe("45.30");
    expect(convertCentsToDecimalPrice("900719925474099300")).toBe("9007199254740993.00");
  });
});
