import type { CheckoutItemRequest, Order, Product, ProductInput, StoreApiErrorBody } from "@/types/modelosDaLoja";
import type { StoreApi } from "./contratoDaApi";
import { StoreApiError } from "./erroDaApi";

async function requestJson<ResponseBody>(baseUrl: string, path: string, init?: RequestInit): Promise<ResponseBody> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch {
    throw new StoreApiError(0, "NETWORK_ERROR", "Não foi possível falar com o servidor. Confira sua conexão e tente de novo.");
  }

  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const errorBody = body as Partial<StoreApiErrorBody> | null;
    throw new StoreApiError(
      response.status,
      errorBody?.error?.code ?? "UNKNOWN_ERROR",
      errorBody?.error?.message ?? "Algo deu errado. Tente de novo em instantes.",
      errorBody?.error?.details ?? [],
    );
  }
  return body as ResponseBody;
}

export function createHttpStoreApi(baseUrl: string): StoreApi {
  return {
    listProducts: () => requestJson<Product[]>(baseUrl, "/products"),
    listOrders: () => requestJson<Order[]>(baseUrl, "/orders"),
    createOrder: (items: CheckoutItemRequest[]) =>
      requestJson<Order>(baseUrl, "/orders", { method: "POST", body: JSON.stringify({ items }) }),
    createProduct: (productInput: ProductInput) =>
      requestJson<Product>(baseUrl, "/products", { method: "POST", body: JSON.stringify(productInput) }),
    updateProduct: (productId: number, productInput: ProductInput) =>
      requestJson<Product>(baseUrl, `/products/${productId}`, { method: "PUT", body: JSON.stringify(productInput) }),
  };
}
