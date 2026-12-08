import type { ErrorRequestHandler, RequestHandler } from "express";
import { ApiError } from "../errors/erroDaApi";

function isMalformedJsonBodyError(error: unknown): boolean {
  return typeof error === "object" && error !== null && "type" in error && error.type === "entity.parse.failed";
}

export const respondWithRouteNotFound: RequestHandler = (request, response) => {
  response.status(404).json({ error: { code: "ROUTE_NOT_FOUND", message: `A rota ${request.method} ${request.path} não existe.` } });
};

export const respondWithApiError: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof ApiError) {
    response.status(error.status).json({
      error: { code: error.code, message: error.message, ...(error.details ? { details: error.details } : {}) },
    });
    return;
  }
  if (isMalformedJsonBodyError(error)) {
    response.status(400).json({ error: { code: "VALIDATION_ERROR", message: "O corpo da requisição não é um JSON válido." } });
    return;
  }
  console.error(error);
  response.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Algo deu errado no servidor. Tente de novo em instantes." } });
};
