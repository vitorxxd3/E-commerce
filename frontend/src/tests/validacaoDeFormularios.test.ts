import { describe, expect, it } from "vitest";
import { normalizePriceText, validateProductForm, type ProductFormValues } from "@/utils/validacaoDeFormularios";

const validValues: ProductFormValues = {
  name: "Café especial",
  description: "",
  unit: "250 g",
  category: "Empório",
  price: "34,90",
  stock: "6",
  imageUrl: "",
};

describe("formulário de produto", () => {
  it("aceita dados válidos", () => {
    expect(validateProductForm(validValues)).toEqual({});
  });

  it("aponta campos obrigatórios", () => {
    const errors = validateProductForm({ ...validValues, name: "", unit: "", category: "" });
    expect(Object.keys(errors).sort()).toEqual(["category", "name", "unit"]);
  });

  it("recusa preço zerado, negativo ou com mais de dois decimais", () => {
    expect(validateProductForm({ ...validValues, price: "0" }).price).toBeDefined();
    expect(validateProductForm({ ...validValues, price: "-5" }).price).toBeDefined();
    expect(validateProductForm({ ...validValues, price: "1,999" }).price).toBeDefined();
  });

  it("recusa estoque negativo ou fracionado", () => {
    expect(validateProductForm({ ...validValues, stock: "-1" }).stock).toBeDefined();
    expect(validateProductForm({ ...validValues, stock: "2.5" }).stock).toBeDefined();
    expect(validateProductForm({ ...validValues, stock: "0" }).stock).toBeUndefined();
  });

  it("entende preço escrito no formato brasileiro", () => {
    expect(normalizePriceText("R$ 1.234,50")).toBe("1234.50");
  });
});

describe("imagem do produto no formulário", () => {
  const baseValues: ProductFormValues = {
    name: "Café especial",
    description: "",
    unit: "250 g",
    category: "Empório",
    price: "34,90",
    stock: "6",
    imageUrl: "",
  };

  it("aceita imagem vazia, caminho local ou endereço https", () => {
    expect(validateProductForm(baseValues).imageUrl).toBeUndefined();
    expect(validateProductForm({ ...baseValues, imageUrl: "/produtos/abacate.webp" }).imageUrl).toBeUndefined();
    expect(validateProductForm({ ...baseValues, imageUrl: "https://exemplo.com/foto.png" }).imageUrl).toBeUndefined();
  });

  it("recusa endereço que não é caminho nem http(s)", () => {
    expect(validateProductForm({ ...baseValues, imageUrl: "javascript:alert(1)" }).imageUrl).toBeDefined();
  });
});
