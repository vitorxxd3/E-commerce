export interface Product {
  id: number;
  name: string;
  description: string;
  unit: string;
  category: string;
  price: string;
  stock: number;
  imageUrl: string | null;
}

export type ProductInput = Omit<Product, "id">;

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: string;
  subtotal: string;
}

export interface Order {
  id: number;
  createdAt: string;
  total: string;
  items: OrderItem[];
}

export interface CheckoutItemRequest {
  productId: number;
  quantity: number;
}

export interface StockShortage {
  productId: number;
  productName: string;
  requested: number;
  available: number;
}

export type StoreApiErrorCode =
  | "INSUFFICIENT_STOCK"
  | "PRODUCT_NOT_FOUND"
  | "VALIDATION_ERROR"
  | "NETWORK_ERROR"
  | "UNKNOWN_ERROR";

export interface StoreApiErrorBody {
  error: {
    code: StoreApiErrorCode;
    message: string;
    details?: StockShortage[];
  };
}

export interface SerializedStoreApiError {
  status: number;
  code: StoreApiErrorCode;
  message: string;
  shortages: StockShortage[];
}

export interface AccountAddress {
  postalCode: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
}

export type AccountRole = "customer" | "admin";

export interface AccountProfile {
  role?: AccountRole;
  fullName: string;
  email: string;
  phone: string;
  address: AccountAddress;
}
