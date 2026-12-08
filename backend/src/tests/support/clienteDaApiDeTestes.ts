import request from "supertest";
import { createApplication } from "../../aplicativo";
import { Order } from "../../models/pedido";
import { Product } from "../../models/produto";

export const testApi = request(createApplication());

export async function findProductStock(productId: number): Promise<number | undefined> {
  const product = await Product.findByPk(productId);
  return product?.stock;
}

export async function countSavedOrders(): Promise<number> {
  return Order.count();
}

export async function setProductStock(productId: number, stock: number): Promise<void> {
  await Product.update({ stock }, { where: { id: productId } });
}
