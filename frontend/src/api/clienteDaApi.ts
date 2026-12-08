import type { StoreApi } from "./contratoDaApi";
import { createHttpStoreApi } from "./apiHttp";
import { createMockStoreApi } from "./apiSimulada";

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
const shouldUseMockApi = (process.env.NEXT_PUBLIC_USE_MOCK_API ?? "true") === "true";

export const storeApiClient: StoreApi = shouldUseMockApi ? createMockStoreApi() : createHttpStoreApi(apiBaseUrl);
