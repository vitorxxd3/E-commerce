import cors from "cors";
import express from "express";
import { environment } from "./config/variaveisDeAmbiente";
import { ordersRouter } from "./http/rotasDePedidos";
import { productsRouter } from "./http/rotasDeProdutos";
import { respondWithApiError, respondWithRouteNotFound } from "./http/tratamentoDeErros";

export function createApplication() {
  const application = express();
  application.disable("x-powered-by");
  application.use(cors({ origin: environment.corsOrigins }));
  application.use(express.json({ limit: "100kb" }));

  application.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });
  application.use("/api/products", productsRouter);
  application.use("/api/orders", ordersRouter);

  application.use(respondWithRouteNotFound);
  application.use(respondWithApiError);
  return application;
}
