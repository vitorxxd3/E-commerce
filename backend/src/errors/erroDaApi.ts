export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "PRODUCT_NOT_FOUND"
  | "INSUFFICIENT_STOCK"
  | "ROUTE_NOT_FOUND"
  | "INTERNAL_ERROR";

export interface StockShortage {
  productId: number;
  productName: string;
  requested: number;
  available: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details?: StockShortage[] | string[];

  constructor(status: number, code: ApiErrorCode, message: string, details?: StockShortage[] | string[]) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function createValidationError(message: string, problems: string[] = []): ApiError {
  return new ApiError(400, "VALIDATION_ERROR", message, problems.length > 0 ? problems : undefined);
}
