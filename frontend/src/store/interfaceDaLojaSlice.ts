import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { clearCart, setCartLineQuantity } from "./carrinhoSlice";

interface ShopInterfaceState {
  isCartDrawerOpen: boolean;
  isCartCollapsedToFloatingButton: boolean;
  floatingCartBumpCount: number;
  isAccountMenuOpen: boolean;
  productIdShownInDetails: number | null;
  searchQuery: string;
  selectedCategory: string | null;
  currentProductPage: number;
}

const initialState: ShopInterfaceState = {
  isCartDrawerOpen: false,
  isCartCollapsedToFloatingButton: false,
  floatingCartBumpCount: 0,
  isAccountMenuOpen: false,
  productIdShownInDetails: null,
  searchQuery: "",
  selectedCategory: null,
  currentProductPage: 1,
};

const shopInterfaceSlice = createSlice({
  name: "shopInterface",
  initialState,
  reducers: {
    openCartDrawer(state) {
      state.isCartDrawerOpen = true;
      state.isCartCollapsedToFloatingButton = false;
      state.isAccountMenuOpen = false;
    },
    collapseCartDrawer(state) {
      state.isCartDrawerOpen = false;
      state.isCartCollapsedToFloatingButton = true;
    },
    closeCartDrawerWithoutFloatingButton(state) {
      state.isCartDrawerOpen = false;
      state.isCartCollapsedToFloatingButton = false;
    },
    revealCartAfterProductAdded(state) {
      if (!state.isCartCollapsedToFloatingButton) state.isCartDrawerOpen = true;
    },
    openAccountMenu(state) {
      state.isAccountMenuOpen = true;
      if (state.isCartDrawerOpen) {
        state.isCartDrawerOpen = false;
        state.isCartCollapsedToFloatingButton = true;
      }
    },
    closeAccountMenu(state) {
      state.isAccountMenuOpen = false;
    },
    showProductDetails(state, action: PayloadAction<number>) {
      state.productIdShownInDetails = action.payload;
    },
    hideProductDetails(state) {
      state.productIdShownInDetails = null;
    },
    changeSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
      state.currentProductPage = 1;
    },
    selectCategory(state, action: PayloadAction<string | null>) {
      state.selectedCategory = action.payload;
      state.currentProductPage = 1;
    },
    clearSearchAndCategory(state) {
      state.searchQuery = "";
      state.selectedCategory = null;
      state.currentProductPage = 1;
    },
    goToProductPage(state, action: PayloadAction<number>) {
      state.currentProductPage = Math.max(1, Math.floor(action.payload));
    },
  },
  extraReducers: (builder) => {
    builder.addCase(setCartLineQuantity, (state) => {
      if (state.isCartCollapsedToFloatingButton) state.floatingCartBumpCount += 1;
    });
    builder.addCase(clearCart, (state) => {
      state.isCartCollapsedToFloatingButton = false;
    });
  },
});

export const {
  openCartDrawer,
  collapseCartDrawer,
  closeCartDrawerWithoutFloatingButton,
  revealCartAfterProductAdded,
  openAccountMenu,
  closeAccountMenu,
  showProductDetails,
  hideProductDetails,
  changeSearchQuery,
  selectCategory,
  clearSearchAndCategory,
  goToProductPage,
} = shopInterfaceSlice.actions;
export const shopInterfaceReducer = shopInterfaceSlice.reducer;
