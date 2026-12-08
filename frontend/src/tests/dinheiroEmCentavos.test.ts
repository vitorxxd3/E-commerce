import { describe, expect, it } from "vitest";
import {
  convertCentsToDecimalPrice,
  convertDecimalPriceToCents,
  formatCentsAsBrazilianReal,
} from "@/utils/dinheiroEmCentavos";

describe("dinheiro em centavos", () => {
  it("converte preço decimal em centavos inteiros", () => {
    expect(convertDecimalPriceToCents("19.90")).toBe(1990);
    expect(convertDecimalPriceToCents("0.10")).toBe(10);
    expect(convertDecimalPriceToCents("7")).toBe(700);
  });

  it("soma sem erro de arredondamento de ponto flutuante", () => {
    const totalInCents = convertDecimalPriceToCents("0.10") + convertDecimalPriceToCents("0.20");
    expect(convertCentsToDecimalPrice(totalInCents)).toBe("0.30");
  });

  it("multiplica preço por quantidade de forma exata", () => {
    const subtotalInCents = convertDecimalPriceToCents("6.50") * 3 + convertDecimalPriceToCents("12.90") * 2;
    expect(convertCentsToDecimalPrice(subtotalInCents)).toBe("45.30");
  });

  it("formata em reais", () => {
    expect(formatCentsAsBrazilianReal(6520).replace(/\s/g, " ")).toBe("R$ 65,20");
  });
});
