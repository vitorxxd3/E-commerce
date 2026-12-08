"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Provider as ReduxProvider } from "react-redux";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { otimoTheme } from "@/theme/temaOtimo";
import { createAppStore, type AppStore } from "@/store/configuracaoDaStore";
import { fetchProducts } from "@/store/produtosSlice";
import { fetchOrderHistory } from "@/store/pedidosSlice";
import { fitCartToAvailableStock, restoreCartLines } from "@/store/carrinhoSlice";
import { restoreAccountSession } from "@/store/contaSlice";
import {
  persistCartAndAccountOnChange,
  readPersistedAccountProfile,
  readPersistedCartLines,
} from "@/store/persistenciaNoNavegador";

function useStoreBootstrappedFromBrowser(store: AppStore): void {
  useEffect(() => {
    store.dispatch(restoreCartLines(readPersistedCartLines()));
    const persistedAccountProfile = readPersistedAccountProfile();
    if (persistedAccountProfile !== undefined) store.dispatch(restoreAccountSession(persistedAccountProfile));
    const stopPersisting = persistCartAndAccountOnChange(store);

    void store.dispatch(fetchProducts()).then((result) => {
      if (fetchProducts.fulfilled.match(result)) store.dispatch(fitCartToAvailableStock(result.payload));
    });
    void store.dispatch(fetchOrderHistory());

    return stopPersisting;
  }, [store]);
}

export function ProvedoresDoApp({ children }: { children: ReactNode }) {
  const [store] = useState(createAppStore);
  useStoreBootstrappedFromBrowser(store);

  return (
    <AppRouterCacheProvider options={{ key: "otimo" }}>
      <ThemeProvider theme={otimoTheme}>
        <CssBaseline />
        <ReduxProvider store={store}>{children}</ReduxProvider>
      </ThemeProvider>
    </AppRouterCacheProvider>
  );
}
