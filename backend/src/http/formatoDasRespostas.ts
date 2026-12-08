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
