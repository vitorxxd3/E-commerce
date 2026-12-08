import { Router } from "express";
import { createOrder, listOrders } from "../services/servicoDePedidos";
import { parseCheckoutRequest } from "../validation/validacaoDePedidos";
import { formatOrderResponse } from "./formatoDasRespostas";

export const ordersRouter = Router();

ordersRouter.get("/", async (_request, response) => {
  const orders = await listOrders();
  response.json(orders.map(formatOrderResponse));
});

ordersRouter.post("/", async (request, response) => {
  const checkoutItems = parseCheckoutRequest(request.body);
  const createdOrder = await createOrder(checkoutItems);
  response.status(201).json(formatOrderResponse(createdOrder));
});
