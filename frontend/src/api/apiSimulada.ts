import type { CheckoutItemRequest, Order, Product, ProductInput, StockShortage } from "@/types/modelosDaLoja";
import { convertCentsToDecimalPrice, convertDecimalPriceToCents } from "@/utils/dinheiroEmCentavos";
import type { StoreApi } from "./contratoDaApi";
import { StoreApiError } from "./erroDaApi";
import { mockSeedOrders, mockSeedProducts } from "./dadosIniciaisSimulados";

interface MockDatabase {
  products: Product[];
  orders: Order[];
  nextOrderId: number;
}

const mockDatabaseStorageKey = "otimo:mock-database:v2";
const simulatedLatencyInMilliseconds = 650;
const stockShortageSimulationQueryParameter = "simularFaltaDeEstoque";

function cloneDeep<Value>(value: Value): Value {
  return JSON.parse(JSON.stringify(value)) as Value;
}

function createFreshMockDatabase(): MockDatabase {
  return { products: cloneDeep(mockSeedProducts), orders: cloneDeep(mockSeedOrders), nextOrderId: 42 };
}

function readMockDatabase(): MockDatabase {
  if (typeof window === "undefined") return createFreshMockDatabase();
  const storedDatabase = window.localStorage.getItem(mockDatabaseStorageKey);
  if (!storedDatabase) return createFreshMockDatabase();
  try {
    return JSON.parse(storedDatabase) as MockDatabase;
  } catch {
    return createFreshMockDatabase();
  }
}

function writeMockDatabase(database: MockDatabase): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(mockDatabaseStorageKey, JSON.stringify(database));
}

let hasSimulatedStockShortage = false;

function shouldSimulateStockShortage(): boolean {
  if (typeof window === "undefined" || hasSimulatedStockShortage) return false;
  return new URLSearchParams(window.location.search).has(stockShortageSimulationQueryParameter);
}

function validateCheckoutItems(items: CheckoutItemRequest[]): void {
  if (!Array.isArray(items) || items.length === 0) {
    throw new StoreApiError(400, "VALIDATION_ERROR", "O carrinho está vazio.");
  }
  const invalidItem = items.find((item) => !Number.isInteger(item.quantity) || item.quantity <= 0);
  if (invalidItem) {
    throw new StoreApiError(400, "VALIDATION_ERROR", "A quantidade de cada item precisa ser um número inteiro maior que zero.");
  }
}

function validateProductInput(productInput: ProductInput): ProductInput {
  const trimmedName = productInput.name?.trim() ?? "";
  if (!trimmedName) throw new StoreApiError(400, "VALIDATION_ERROR", "Informe o nome do produto.");
  if (!/^\d+(\.\d{1,2})?$/.test(String(productInput.price)) || convertDecimalPriceToCents(productInput.price) <= 0) {
    throw new StoreApiError(400, "VALIDATION_ERROR", "O preço precisa ser maior que zero, com até 2 casas decimais.");
  }
  if (!Number.isInteger(productInput.stock) || productInput.stock < 0) {
    throw new StoreApiError(400, "VALIDATION_ERROR", "O estoque precisa ser um número inteiro maior ou igual a zero.");
  }
  return {
    name: trimmedName,
    description: productInput.description?.trim() ?? "",
    unit: productInput.unit?.trim() ?? "",
    category: productInput.category?.trim() ?? "",
    price: convertCentsToDecimalPrice(convertDecimalPriceToCents(productInput.price)),
    stock: productInput.stock,
    imageUrl: productInput.imageUrl?.trim() || null,
  };
}

export function resetMockDatabase(): void {
  if (typeof window !== "undefined") window.localStorage.removeItem(mockDatabaseStorageKey);
  hasSimulatedStockShortage = false;
}

export function createMockStoreApi({ latencyInMilliseconds = simulatedLatencyInMilliseconds } = {}): StoreApi {
  const waitForSimulatedNetwork = () => new Promise<void>((resolve) => setTimeout(resolve, latencyInMilliseconds));

  return {
    async listProducts() {
      await waitForSimulatedNetwork();
      return readMockDatabase().products;
    },

    async listOrders() {
      await waitForSimulatedNetwork();
      return [...readMockDatabase().orders].sort((first, second) => second.id - first.id);
    },

    async createOrder(items) {
      await waitForSimulatedNetwork();
      validateCheckoutItems(items);
      const database = readMockDatabase();

      if (shouldSimulateStockShortage()) {
        hasSimulatedStockShortage = true;
        const firstProduct = database.products.find((product) => product.id === items[0].productId);
        if (firstProduct) firstProduct.stock = Math.max(0, items[0].quantity - 1);
        writeMockDatabase(database);
      }

      const productsById = new Map(database.products.map((product) => [product.id, product]));
      const missingItem = items.find((item) => !productsById.has(item.productId));
      if (missingItem) {
        throw new StoreApiError(404, "PRODUCT_NOT_FOUND", `O produto ${missingItem.productId} não existe.`);
      }

      const shortages: StockShortage[] = items
        .map((item) => ({ item, product: productsById.get(item.productId)! }))
        .filter(({ item, product }) => item.quantity > product.stock)
        .map(({ item, product }) => ({
          productId: product.id,
          productName: product.name,
          requested: item.quantity,
          available: product.stock,
        }));

      if (shortages.length > 0) {
        const productNames = shortages.map((shortage) => shortage.productName).join(", ");
        throw new StoreApiError(409, "INSUFFICIENT_STOCK", `Estoque insuficiente para: ${productNames}.`, shortages);
      }

      let totalInCents = 0;
      const orderItems = items.map((item) => {
        const product = productsById.get(item.productId)!;
        const unitPriceInCents = convertDecimalPriceToCents(product.price);
        const subtotalInCents = unitPriceInCents * item.quantity;
        totalInCents += subtotalInCents;
        product.stock -= item.quantity;
        return {
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: product.price,
          subtotal: convertCentsToDecimalPrice(subtotalInCents),
        };
      });

      const createdOrder: Order = {
        id: database.nextOrderId,
        createdAt: new Date().toISOString(),
        total: convertCentsToDecimalPrice(totalInCents),
        items: orderItems,
      };
      database.orders.unshift(createdOrder);
      database.nextOrderId += 1;
      writeMockDatabase(database);
      return createdOrder;
    },

    async createProduct(productInput) {
      await waitForSimulatedNetwork();
      const validatedInput = validateProductInput(productInput);
      const database = readMockDatabase();
      const nextProductId = database.products.reduce((highestId, product) => Math.max(highestId, product.id), 0) + 1;
      const createdProduct: Product = { id: nextProductId, ...validatedInput };
      database.products.push(createdProduct);
      writeMockDatabase(database);
      return createdProduct;
    },

    async updateProduct(productId, productInput) {
      await waitForSimulatedNetwork();
      const validatedInput = validateProductInput(productInput);
      const database = readMockDatabase();
      const productIndex = database.products.findIndex((product) => product.id === productId);
      if (productIndex === -1) throw new StoreApiError(404, "PRODUCT_NOT_FOUND", `O produto ${productId} não existe.`);
      const updatedProduct: Product = { id: productId, ...validatedInput };
      database.products[productIndex] = updatedProduct;
      writeMockDatabase(database);
      return updatedProduct;
    },
  };
}
