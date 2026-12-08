import { createAsyncThunk, createSlice, isAnyOf } from "@reduxjs/toolkit";
import { storeApiClient } from "@/api/clienteDaApi";
import { serializeUnknownError } from "@/api/erroDaApi";
import type { Order, SerializedStoreApiError, StockShortage } from "@/types/modelosDaLoja";
import { clearCart, fitCartToAvailableStock, removeProductFromCart, setCartLineQuantity } from "./carrinhoSlice";
import { fetchProducts } from "./produtosSlice";
import { fetchOrderHistory } from "./pedidosSlice";
import type { RootState } from "./configuracaoDaStore";

type CheckoutStatus = "idle" | "submitting" | "succeeded" | "failed";

interface CheckoutState {
  status: CheckoutStatus;
  error: SerializedStoreApiError | null;
  stockShortages: StockShortage[];
  confirmedOrder: Order | null;
}

const initialState: CheckoutState = {
  status: "idle",
  error: null,
  stockShortages: [],
  confirmedOrder: null,
};

export const submitCheckout = createAsyncThunk<Order, void, { state: RootState; rejectValue: SerializedStoreApiError }>(
  "checkout/submitCheckout",
  async (_, { getState, dispatch, rejectWithValue }) => {
    const checkoutItems = getState().cart.lines.map((line) => ({ productId: line.productId, quantity: line.quantity }));
    try {
      const createdOrder = await storeApiClient.createOrder(checkoutItems);
      dispatch(clearCart());
      void dispatch(fetchProducts());
      void dispatch(fetchOrderHistory());
      return createdOrder;
    } catch (error) {
      void dispatch(fetchProducts());
      return rejectWithValue(serializeUnknownError(error));
    }
  },
  {
    condition: (_, { getState }) => {
      const { cart, checkout } = getState();
      return cart.lines.length > 0 && checkout.status !== "submitting";
    },
  },
);

const checkoutSlice = createSlice({
  name: "checkout",
  initialState,
  reducers: {
    dismissCheckoutConfirmation(state) {
      state.status = "idle";
      state.confirmedOrder = null;
    },
    adjustCartAfterStockShortageAcknowledged(state) {
      state.status = "idle";
      state.error = null;
      state.stockShortages = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitCheckout.pending, (state) => {
        state.status = "submitting";
        state.error = null;
        state.stockShortages = [];
      })
      .addCase(submitCheckout.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.confirmedOrder = action.payload;
      })
      .addCase(submitCheckout.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? null;
        state.stockShortages = action.payload?.shortages ?? [];
      })
      .addMatcher(isAnyOf(setCartLineQuantity, removeProductFromCart, fitCartToAvailableStock), (state) => {
        if (state.status === "failed") {
          state.status = "idle";
          state.error = null;
          state.stockShortages = [];
        }
      });
  },
});

export const { dismissCheckoutConfirmation, adjustCartAfterStockShortageAcknowledged } = checkoutSlice.actions;
export const checkoutReducer = checkoutSlice.reducer;
