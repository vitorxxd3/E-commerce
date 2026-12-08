import { beforeEach, describe, expect, it } from "vitest";
import { createMockStoreApi, resetMockDatabase } from "@/api/apiSimulada";
import { StoreApiError } from "@/api/erroDaApi";
import type { ProductInput } from "@/types/modelosDaLoja";

const storeApi = createMockStoreApi({ latencyInMilliseconds: 0 });

async function findStock(productId: number) {
  const products = await storeApi.listProducts();
  return products.find((product) => product.id === productId)?.stock;
}

async function captureStoreApiError(pendingRequest: Promise<unknown>): Promise<StoreApiError> {
  try {
    await pendingRequest;
  } catch (error) {
    if (error instanceof StoreApiError) return error;
    throw error;
  }
  throw new Error("A requisição deveria ter falhado.");
}

const validProductInput: ProductInput = {
  name: "Café especial",
  description: "Torra média.",
  unit: "250 g",
  category: "Empório",
  price: "34.90",
  stock: 6,
  imageUrl: null,
};

beforeEach(() => {
  resetMockDatabase();
});

describe("finalização da compra na API simulada", () => {
  it("cria o pedido, calcula o total no servidor e baixa o estoque", async () => {
    const order = await storeApi.createOrder([
      { productId: 1, quantity: 3 },
      { productId: 10, quantity: 2 },
    ]);
    expect(order.total).toBe("28.50");
    expect(order.items).toContainEqual({ productId: 1, productName: "Abacate", quantity: 3, unitPrice: "6.50", subtotal: "19.50" });
    expect(await findStock(1)).toBe(15);
    expect(await findStock(10)).toBe(38);
    expect((await storeApi.listOrders())[0].id).toBe(order.id);
  });

  it("recusa tudo com 409 quando um item não tem estoque e não mexe em nada", async () => {
    const error = await captureStoreApiError(
      storeApi.createOrder([
        { productId: 1, quantity: 1 },
        { productId: 5, quantity: 5 },
      ]),
    );
    expect(error.status).toBe(409);
    expect(error.code).toBe("INSUFFICIENT_STOCK");
    expect(error.message).toContain("Morangos");
    expect(error.shortages).toEqual([{ productId: 5, productName: "Morangos", requested: 5, available: 2 }]);
    expect(await findStock(1)).toBe(18);
    expect(await findStock(5)).toBe(2);
  });

  it("recusa o produto esgotado", async () => {
    const error = await captureStoreApiError(storeApi.createOrder([{ productId: 2, quantity: 1 }]));
    expect(error.status).toBe(409);
  });

  it("responde 400 para dados inválidos", async () => {
    expect((await captureStoreApiError(storeApi.createOrder([]))).status).toBe(400);
    expect((await captureStoreApiError(storeApi.createOrder([{ productId: 1, quantity: 0 }]))).status).toBe(400);
    expect((await captureStoreApiError(storeApi.createOrder([{ productId: 1, quantity: 1.5 }]))).status).toBe(400);
  });

  it("responde 404 para produto inexistente", async () => {
    expect((await captureStoreApiError(storeApi.createOrder([{ productId: 999, quantity: 1 }]))).status).toBe(404);
  });
});

describe("cadastro e edição de produtos na API simulada", () => {
  it("cadastra um produto com o próximo código", async () => {
    const createdProduct = await storeApi.createProduct(validProductInput);
    expect(createdProduct).toEqual({ id: 17, ...validProductInput });
    expect(await storeApi.listProducts()).toHaveLength(17);
  });

  it("edita um produto existente", async () => {
    const updatedProduct = await storeApi.updateProduct(1, { ...validProductInput, name: "Abacate maduro", stock: 3 });
    expect(updatedProduct.name).toBe("Abacate maduro");
    expect(await findStock(1)).toBe(3);
  });

  it("recusa preço ou estoque inválidos com 400", async () => {
    expect((await captureStoreApiError(storeApi.createProduct({ ...validProductInput, price: "-1" }))).status).toBe(400);
    expect((await captureStoreApiError(storeApi.createProduct({ ...validProductInput, stock: -2 }))).status).toBe(400);
    expect((await captureStoreApiError(storeApi.createProduct({ ...validProductInput, name: " " }))).status).toBe(400);
  });

  it("responde 404 ao editar produto inexistente", async () => {
    expect((await captureStoreApiError(storeApi.updateProduct(999, validProductInput))).status).toBe(404);
  });
});
