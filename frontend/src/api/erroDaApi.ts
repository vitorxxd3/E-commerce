import type { SerializedStoreApiError, StockShortage, StoreApiErrorCode } from "@/types/modelosDaLoja";

export class StoreApiError extends Error {
  readonly status: number;
  readonly code: StoreApiErrorCode;
  readonly shortages: StockShortage[];

  constructor(status: number, code: StoreApiErrorCode, message: string, shortages: StockShortage[] = []) {
    super(message);
    this.name = "StoreApiError";
    this.status = status;
    this.code = code;
    this.shortages = shortages;
  }

  toSerializable(): SerializedStoreApiError {
    return { status: this.status, code: this.code, message: this.message, shortages: this.shortages };
  }
}

export function serializeUnknownError(error: unknown): SerializedStoreApiError {
  if (error instanceof StoreApiError) return error.toSerializable();
  return {
    status: 0,
    code: "NETWORK_ERROR",
    message: "Não foi possível falar com o servidor. Confira sua conexão e tente de novo.",
    shortages: [],
  };
}
