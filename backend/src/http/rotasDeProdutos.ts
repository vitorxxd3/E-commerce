import { Router } from "express";
import { createProduct, listProducts, updateProduct } from "../services/servicoDeProdutos";
import { parseProductIdParameter, parseProductInput } from "../validation/validacaoDeProdutos";
import { formatProductResponse } from "./formatoDasRespostas";

export const productsRouter = Router();

productsRouter.get("/", async (_request, response) => {
  const products = await listProducts();
  response.json(products.map(formatProductResponse));
});

productsRouter.post("/", async (request, response) => {
  const productInput = parseProductInput(request.body);
  const createdProduct = await createProduct(productInput);
  response.status(201).json(formatProductResponse(createdProduct));
});

productsRouter.put("/:productId", async (request, response) => {
  const productId = parseProductIdParameter(request.params.productId);
  const productInput = parseProductInput(request.body);
  const updatedProduct = await updateProduct(productId, productInput);
  response.json(formatProductResponse(updatedProduct));
});
