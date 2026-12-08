import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { storeApiClient } from "@/api/clienteDaApi";
import { serializeUnknownError } from "@/api/erroDaApi";
import type { Order, SerializedStoreApiError } from "@/types/modelosDaLoja";

interface OrdersState {
  items: Order[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: SerializedStoreApiError | null;
}

const initialState: OrdersState = {
  items: [],
  status: "idle",
  error: null,
};

export const fetchOrderHistory = createAsyncThunk<Order[], void, { rejectValue: SerializedStoreApiError }>(
  "orders/fetchOrderHistory",
  async (_, { rejectWithValue }) => {
    try {
      return await storeApiClient.listOrders();
    } catch (error) {
      return rejectWithValue(serializeUnknownError(error));
    }
  },
);

const ordersSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrderHistory.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchOrderHistory.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchOrderHistory.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? null;
      });
  },
});

export const ordersReducer = ordersSlice.reducer;
