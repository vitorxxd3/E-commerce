import { sequelize } from "../database/conexaoComBanco";
import { ApiError, type StockShortage } from "../errors/erroDaApi";
import { OrderItem } from "../models/itemDoPedido";
import { Order } from "../models/pedido";
import { Product } from "../models/produto";
import type { CheckoutItem } from "../validation/validacaoDePedidos";

export async function listOrders(): Promise<Order[]> {
  return Order.findAll({
    include: [{ model: OrderItem, as: "items" }],
    order: [
      ["id", "DESC"],
      [{ model: OrderItem, as: "items" }, "id", "ASC"],
    ],
  });
}

export async function createOrder(checkoutItems: CheckoutItem[]): Promise<Order> {
  const createdOrderId = await sequelize.transaction(async (transaction) => {
    const requestedProductIds = checkoutItems.map((checkoutItem) => checkoutItem.productId);
    const lockedProducts = await Product.findAll({
      where: { id: requestedProductIds },
      order: [["id", "ASC"]],
      lock: transaction.LOCK.UPDATE,
      transaction,
    });
    const productsById = new Map(lockedProducts.map((product) => [product.id, product]));

    const missingProductIds = requestedProductIds.filter((productId) => !productsById.has(productId));
    if (missingProductIds.length > 0) {
      throw new ApiError(404, "PRODUCT_NOT_FOUND", `Produto não encontrado: ${missingProductIds.join(", ")}.`);
    }

    const stockShortages: StockShortage[] = checkoutItems
      .map((checkoutItem) => ({ checkoutItem, product: productsById.get(checkoutItem.productId)! }))
      .filter(({ checkoutItem, product }) => checkoutItem.quantity > product.stock)
      .map(({ checkoutItem, product }) => ({
        productId: product.id,
        productName: product.name,
        requested: checkoutItem.quantity,
        available: product.stock,
      }));
    if (stockShortages.length > 0) {
      const productNames = stockShortages.map((stockShortage) => stockShortage.productName).join(", ");
      throw new ApiError(409, "INSUFFICIENT_STOCK", `Estoque insuficiente para: ${productNames}.`, stockShortages);
    }

    const orderItemsData = checkoutItems.map((checkoutItem) => {
      const product = productsById.get(checkoutItem.productId)!;
      return {
        productId: product.id,
        productName: product.name,
        quantity: checkoutItem.quantity,
        unitPriceInCents: product.priceInCents,
        subtotalInCents: product.priceInCents * checkoutItem.quantity,
      };
    });
    const totalInCents = orderItemsData.reduce((runningTotal, orderItemData) => runningTotal + orderItemData.subtotalInCents, 0);

    for (const checkoutItem of checkoutItems) {
      await productsById.get(checkoutItem.productId)!.decrement("stock", { by: checkoutItem.quantity, transaction });
    }

    const order = await Order.create({ totalInCents }, { transaction });
    await OrderItem.bulkCreate(
      orderItemsData.map((orderItemData) => ({ ...orderItemData, orderId: order.id })),
      { transaction },
    );
    return order.id;
  });

  const createdOrder = await Order.findByPk(createdOrderId, {
    include: [{ model: OrderItem, as: "items" }],
    order: [[{ model: OrderItem, as: "items" }, "id", "ASC"]],
  });
  return createdOrder!;
}
