import type { CheckoutItemRequest, Order, Product, ProductInput } from "@/types/modelosDaLoja";

export interface StoreApi {
  listProducts(): Promise<Product[]>;
  listOrders(): Promise<Order[]>;
  createOrder(items: CheckoutItemRequest[]): Promise<Order>;
  createProduct(productInput: ProductInput): Promise<Product>;
  updateProduct(productId: number, productInput: ProductInput): Promise<Product>;
}
