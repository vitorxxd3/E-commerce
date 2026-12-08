import type { Order } from "../models/pedido";
import type { Product } from "../models/produto";
import { convertCentsToDecimalPrice } from "../utils/dinheiroEmCentavos";

export function formatProductResponse(product: Product) {
  return {
    id: product.id,
    name: product.name,
    description: product.description,
    unit: product.unit,
    category: product.category,
    price: convertCentsToDecimalPrice(product.priceInCents),
    stock: product.stock,
    imageUrl: product.imageUrl ?? null,
  };
}

export function formatOrderResponse(order: Order) {
  return {
    id: order.id,
    createdAt: order.createdAt.toISOString(),
    total: convertCentsToDecimalPrice(order.totalInCents),
    items: (order.items ?? []).map((orderItem) => ({
      productId: orderItem.productId,
      productName: orderItem.productName,
      quantity: orderItem.quantity,
      unitPrice: convertCentsToDecimalPrice(orderItem.unitPriceInCents),
      subtotal: convertCentsToDecimalPrice(orderItem.subtotalInCents),
    })),
  };
}
