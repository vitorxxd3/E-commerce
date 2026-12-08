import { createValidationError } from "../errors/erroDaApi";

export interface CheckoutItem {
  productId: number;
  quantity: number;
}

const maximumDistinctItemsPerOrder = 100;

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

export function parseCheckoutRequest(body: unknown): CheckoutItem[] {
  if (typeof body !== "object" || body === null || !("items" in body)) {
    throw createValidationError("Envie os itens da compra no campo \"items\".");
  }
  const { items } = body as { items: unknown };
  if (!Array.isArray(items)) {
    throw createValidationError("O campo \"items\" precisa ser uma lista.");
  }
  if (items.length === 0) {
    throw createValidationError("O carrinho está vazio. Adicione pelo menos um produto.");
  }
  if (items.length > maximumDistinctItemsPerOrder) {
    throw createValidationError(`Uma compra pode ter no máximo ${maximumDistinctItemsPerOrder} itens.`);
  }

  const problems: string[] = [];
  const quantityByProductId = new Map<number, number>();
  items.forEach((item: unknown, index) => {
    const position = index + 1;
    const { productId, quantity } = (typeof item === "object" && item !== null ? item : {}) as Record<string, unknown>;
    if (!isPositiveInteger(productId)) problems.push(`Item ${position}: "productId" precisa ser um número inteiro positivo.`);
    if (!isPositiveInteger(quantity)) problems.push(`Item ${position}: "quantity" precisa ser um número inteiro maior que zero.`);
    if (isPositiveInteger(productId) && isPositiveInteger(quantity)) {
      quantityByProductId.set(productId, (quantityByProductId.get(productId) ?? 0) + quantity);
    }
  });

  if (problems.length > 0) {
    throw createValidationError("Há itens inválidos na compra.", problems);
  }

  return [...quantityByProductId.entries()].map(([productId, quantity]) => ({ productId, quantity }));
}
