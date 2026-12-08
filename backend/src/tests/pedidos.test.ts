import { describe, expect, it } from "vitest";
import { Product } from "../models/produto";
import { countSavedOrders, findProductStock, setProductStock, testApi } from "./support/clienteDaApiDeTestes";

describe("POST /api/orders — compra com sucesso", () => {
  it("registra o pedido com preços do servidor e diminui o estoque", async () => {
    const response = await testApi.post("/api/orders").send({
      items: [
        { productId: 1, quantity: 3 },
        { productId: 10, quantity: 2 },
      ],
    });

    expect(response.status).toBe(201);
    expect(response.body.total).toBe("28.50");
    expect(response.body.items).toEqual([
      { productId: 1, productName: "Abacate", quantity: 3, unitPrice: "6.50", subtotal: "19.50" },
      { productId: 10, productName: "Cenoura", quantity: 2, unitPrice: "4.50", subtotal: "9.00" },
    ]);
    expect(Number.isNaN(Date.parse(response.body.createdAt))).toBe(false);
    expect(await findProductStock(1)).toBe(15);
    expect(await findProductStock(10)).toBe(38);
    expect(await countSavedOrders()).toBe(1);
  });

  it("ignora preço e total enviados pelo cliente", async () => {
    const response = await testApi.post("/api/orders").send({
      total: "0.01",
      items: [{ productId: 1, quantity: 1, price: "0.01", unitPrice: "0.01" }],
    });

    expect(response.status).toBe(201);
    expect(response.body.total).toBe("6.50");
    expect(response.body.items[0].unitPrice).toBe("6.50");
  });

  it("soma valores sem erro de arredondamento (0,10 + 0,20 = 0,30)", async () => {
    const tenCents = await Product.create({ name: "Bala", description: "", unit: "unidade", category: "Snacks", priceInCents: 10, stock: 5 });
    const twentyCents = await Product.create({ name: "Chiclete", description: "", unit: "unidade", category: "Snacks", priceInCents: 20, stock: 5 });

    const response = await testApi.post("/api/orders").send({
      items: [
        { productId: tenCents.id, quantity: 1 },
        { productId: twentyCents.id, quantity: 1 },
      ],
    });

    expect(response.status).toBe(201);
    expect(response.body.total).toBe("0.30");
  });

  it("aparece no histórico, do mais recente para o mais antigo", async () => {
    await testApi.post("/api/orders").send({ items: [{ productId: 1, quantity: 1 }] });
    await testApi.post("/api/orders").send({ items: [{ productId: 3, quantity: 2 }] });

    const response = await testApi.get("/api/orders");

    expect(response.status).toBe(200);
    expect(response.body.map((order: { id: number }) => order.id)).toEqual([2, 1]);
    expect(response.body[0]).toMatchObject({ total: "31.80", items: [{ productName: "Mirtilos", quantity: 2 }] });
  });
});

describe("POST /api/orders — falta de estoque", () => {
  it("recusa a compra inteira com 409 e não altera nada no banco", async () => {
    const response = await testApi.post("/api/orders").send({
      items: [
        { productId: 1, quantity: 1 },
        { productId: 5, quantity: 5 },
      ],
    });

    expect(response.status).toBe(409);
    expect(response.body.error.code).toBe("INSUFFICIENT_STOCK");
    expect(response.body.error.message).toContain("Morangos");
    expect(response.body.error.details).toEqual([{ productId: 5, productName: "Morangos", requested: 5, available: 2 }]);
    expect(await findProductStock(1)).toBe(18);
    expect(await findProductStock(5)).toBe(2);
    expect(await countSavedOrders()).toBe(0);
  });

  it("recusa produto esgotado", async () => {
    const response = await testApi.post("/api/orders").send({ items: [{ productId: 2, quantity: 1 }] });

    expect(response.status).toBe(409);
    expect(response.body.error.details[0]).toMatchObject({ productName: "Banana orgânica", available: 0 });
  });

  it("soma linhas repetidas do mesmo produto antes de conferir o estoque", async () => {
    const response = await testApi.post("/api/orders").send({
      items: [
        { productId: 5, quantity: 2 },
        { productId: 5, quantity: 1 },
      ],
    });

    expect(response.status).toBe(409);
    expect(response.body.error.details[0]).toMatchObject({ requested: 3, available: 2 });
    expect(await findProductStock(5)).toBe(2);
  });

  it("nunca deixa o estoque negativo com compras simultâneas", async () => {
    await setProductStock(1, 3);

    const simultaneousResponses = await Promise.all(
      Array.from({ length: 8 }, () => testApi.post("/api/orders").send({ items: [{ productId: 1, quantity: 1 }] })),
    );
    const statusCodes = simultaneousResponses.map((response) => response.status);

    expect(statusCodes.filter((statusCode) => statusCode === 201)).toHaveLength(3);
    expect(statusCodes.filter((statusCode) => statusCode === 409)).toHaveLength(5);
    expect(await findProductStock(1)).toBe(0);
    expect(await countSavedOrders()).toBe(3);
  });
});

describe("POST /api/orders — dados inválidos", () => {
  it.each([
    ["carrinho vazio", { items: [] }],
    ["sem o campo items", {}],
    ["items que não é lista", { items: "1" }],
    ["quantidade zero", { items: [{ productId: 1, quantity: 0 }] }],
    ["quantidade negativa", { items: [{ productId: 1, quantity: -2 }] }],
    ["quantidade fracionada", { items: [{ productId: 1, quantity: 1.5 }] }],
    ["quantidade em texto", { items: [{ productId: 1, quantity: "2" }] }],
    ["produto sem código", { items: [{ quantity: 1 }] }],
  ])("responde 400 para %s e não altera nada", async (_caseName, requestBody) => {
    const response = await testApi.post("/api/orders").send(requestBody);

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(response.body.error.message).toEqual(expect.any(String));
    expect(await findProductStock(1)).toBe(18);
    expect(await countSavedOrders()).toBe(0);
  });

  it("responde 400 para JSON malformado", async () => {
    const response = await testApi.post("/api/orders").set("Content-Type", "application/json").send("{ items: ");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("responde 404 para produto que não existe e não altera os outros itens", async () => {
    const response = await testApi.post("/api/orders").send({
      items: [
        { productId: 1, quantity: 1 },
        { productId: 999, quantity: 1 },
      ],
    });

    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe("PRODUCT_NOT_FOUND");
    expect(await findProductStock(1)).toBe(18);
    expect(await countSavedOrders()).toBe(0);
  });
});
