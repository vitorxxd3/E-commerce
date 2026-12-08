import { ApiError } from "../errors/erroDaApi";
import { Product } from "../models/produto";
import type { ProductInput } from "../validation/validacaoDeProdutos";

export async function listProducts(): Promise<Product[]> {
  return Product.findAll({ order: [["id", "ASC"]] });
}

export async function createProduct(productInput: ProductInput): Promise<Product> {
  return Product.create(productInput);
}

export async function updateProduct(productId: number, productInput: ProductInput): Promise<Product> {
  const product = await Product.findByPk(productId);
  if (!product) {
    throw new ApiError(404, "PRODUCT_NOT_FOUND", `O produto ${productId} não existe.`);
  }
  return product.update(productInput);
}
