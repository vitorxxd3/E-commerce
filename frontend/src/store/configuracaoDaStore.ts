import { configureStore } from "@reduxjs/toolkit";
import { productsReducer } from "./produtosSlice";
import { cartReducer } from "./carrinhoSlice";
import { checkoutReducer } from "./finalizacaoDeCompraSlice";
import { ordersReducer } from "./pedidosSlice";
import { shopInterfaceReducer } from "./interfaceDaLojaSlice";
import { accountReducer } from "./contaSlice";

export function createAppStore() {
  return configureStore({
    reducer: {
      products: productsReducer,
      cart: cartReducer,
      checkout: checkoutReducer,
      orders: ordersReducer,
      shopInterface: shopInterfaceReducer,
      account: accountReducer,
    },
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
