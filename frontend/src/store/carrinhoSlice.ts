import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Product } from "@/types/modelosDaLoja";

export interface CartLine {
  productId: number;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
}

const initialState: CartState = {
  lines: [],
};

interface CartQuantityChange {
  productId: number;
  quantity: number;
  availableStock: number;
}

function clampQuantityToStock(quantity: number, availableStock: number): number {
  if (!Number.isFinite(quantity)) return 0;
  return Math.max(0, Math.min(Math.floor(quantity), availableStock));
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCartLineQuantity(state, action: PayloadAction<CartQuantityChange>) {
      const { productId, availableStock } = action.payload;
      const quantity = clampQuantityToStock(action.payload.quantity, availableStock);
      const existingLine = state.lines.find((line) => line.productId === productId);
      if (quantity === 0) {
        state.lines = state.lines.filter((line) => line.productId !== productId);
      } else if (existingLine) {
        existingLine.quantity = quantity;
      } else {
        state.lines.push({ productId, quantity });
      }
    },
    removeProductFromCart(state, action: PayloadAction<number>) {
      state.lines = state.lines.filter((line) => line.productId !== action.payload);
    },
    clearCart(state) {
      state.lines = [];
    },
    restoreCartLines(state, action: PayloadAction<CartLine[]>) {
      state.lines = action.payload.filter(
        (line) => Number.isInteger(line.productId) && Number.isInteger(line.quantity) && line.quantity > 0,
      );
    },
    fitCartToAvailableStock(state, action: PayloadAction<Product[]>) {
      const stockByProductId = new Map(action.payload.map((product) => [product.id, product.stock]));
      state.lines = state.lines
        .map((line) => ({ ...line, quantity: clampQuantityToStock(line.quantity, stockByProductId.get(line.productId) ?? 0) }))
        .filter((line) => line.quantity > 0);
    },
  },
});

export const { setCartLineQuantity, removeProductFromCart, clearCart, restoreCartLines, fitCartToAvailableStock } =
  cartSlice.actions;
export const cartReducer = cartSlice.reducer;
