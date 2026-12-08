import { describe, expect, it } from "vitest";
import { testApi } from "./support/clienteDaApiDeTestes";

const validProductBody = {
  name: "Café especial",
  description: "Torra média.",
  unit: "250 g",
  category: "Mercearia",
  price: "34.90",
  stock: 6,
  imageUrl: "/produtos/cafe-especial.webp",
};

describe("GET /api/products", () => {
  it("lista os produtos iniciais com preço em texto decimal, incluindo um esgotado", async () => {
    const response = await testApi.get("/api/products");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(16);
    expect(response.body[0]).toEqual({
      id: 1,
      name: "Abacate",
      description: expect.any(String),
      unit: "unidade",
      category: "Frutas",
      price: "6.50",
      stock: 18,
      imageUrl: "/produtos/abacate.webp",
    });
    expect(response.body.some((product: { stock: number }) => product.stock === 0)).toBe(true);
  });
});

describe("POST /api/products", () => {
  it("cadastra um produto", async () => {
    const response = await testApi.post("/api/products").send(validProductBody);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: 17, ...validProductBody });
  });

  it("cadastra sem imagem, guardando imageUrl como null", async () => {
    const { imageUrl: _imageUrl, ...bodyWithoutImage } = validProductBody;
    const response = await testApi.post("/api/products").send(bodyWithoutImage);

    expect(response.status).toBe(201);
    expect(response.body.imageUrl).toBeNull();
  });

  it.each([
    ["preço negativo", { price: "-1" }],
    ["preço zero", { price: "0" }],
    ["preço com três casas", { price: "1.999" }],
    ["estoque negativo", { stock: -1 }],
    ["estoque fracionado", { stock: 2.5 }],
    ["nome vazio", { name: "  " }],
    ["imagem com endereço inválido", { imageUrl: "javascript:alert(1)" }],
  ])("responde 400 para %s", async (_caseName, invalidFields) => {
    const response = await testApi.post("/api/products").send({ ...validProductBody, ...invalidFields });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.details.length).toBeGreaterThan(0);
  });
});

describe("PUT /api/products/:productId", () => {
  it("edita um produto existente", async () => {
    const response = await testApi.put("/api/products/4").send({ ...validProductBody, name: "Abacate maduro", stock: 42 });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ id: 4, name: "Abacate maduro", stock: 42, price: "34.90" });
  });

  it("responde 404 para produto que não existe", async () => {
    const response = await testApi.put("/api/products/999").send(validProductBody);

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("PRODUCT_NOT_FOUND");
  });

  it("responde 400 para código inválido", async () => {
    const response = await testApi.put("/api/products/abc").send(validProductBody);

    expect(response.status).toBe(400);
  });
});

describe("rotas desconhecidas", () => {
  it("responde 404 em JSON", async () => {
    const response = await testApi.get("/api/nao-existe");

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("ROUTE_NOT_FOUND");
  });
});
