import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { storeApiClient } from "@/api/clienteDaApi";
import { serializeUnknownError } from "@/api/erroDaApi";
import type { Product, ProductInput, SerializedStoreApiError } from "@/types/modelosDaLoja";

type LoadingStatus = "idle" | "loading" | "succeeded" | "failed";

interface ProductsState {
  items: Product[];
  status: LoadingStatus;
  error: SerializedStoreApiError | null;
  hasLoadedOnce: boolean;
}

const initialState: ProductsState = {
  items: [],
  status: "idle",
  error: null,
  hasLoadedOnce: false,
};

export const fetchProducts = createAsyncThunk<Product[], void, { rejectValue: SerializedStoreApiError }>(
  "products/fetchProducts",
  async (_, { rejectWithValue }) => {
    try {
      return await storeApiClient.listProducts();
    } catch (error) {
      return rejectWithValue(serializeUnknownError(error));
    }
  },
);

export interface ProductSaveRequest {
  productId: number | null;
  productInput: ProductInput;
}

export const saveProduct = createAsyncThunk<Product, ProductSaveRequest, { rejectValue: SerializedStoreApiError }>(
  "products/saveProduct",
  async ({ productId, productInput }, { rejectWithValue }) => {
    try {
      return productId === null
        ? await storeApiClient.createProduct(productInput)
        : await storeApiClient.updateProduct(productId, productInput);
    } catch (error) {
      return rejectWithValue(serializeUnknownError(error));
    }
  },
);

const productsSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
        state.hasLoadedOnce = true;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? null;
      })
      .addCase(saveProduct.fulfilled, (state, action) => {
        const savedProduct = action.payload;
        const existingIndex = state.items.findIndex((product) => product.id === savedProduct.id);
        if (existingIndex === -1) state.items.push(savedProduct);
        else state.items[existingIndex] = savedProduct;
      });
  },
});

export const productsReducer = productsSlice.reducer;
