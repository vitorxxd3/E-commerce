import type { ReactElement } from "react";
import { render } from "@testing-library/react";
import { Provider } from "react-redux";
import { ThemeProvider } from "@mui/material/styles";
import { createAppStore, type AppStore } from "@/store/configuracaoDaStore";
import { fetchProducts } from "@/store/produtosSlice";
import { otimoTheme } from "@/theme/temaOtimo";
import type { Product } from "@/types/modelosDaLoja";

interface RenderWithStoreOptions {
  products?: Product[];
  store?: AppStore;
}

export function renderWithStoreAndTheme(component: ReactElement, { products = [], store = createAppStore() }: RenderWithStoreOptions = {}) {
  if (products.length > 0) store.dispatch(fetchProducts.fulfilled(products, "produtos-do-teste"));
  const renderResult = render(
    <Provider store={store}>
      <ThemeProvider theme={otimoTheme}>{component}</ThemeProvider>
    </Provider>,
  );
  return { store, ...renderResult };
}

export function buildTestProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: "Granola sem açúcar",
    description: "Aveia, castanhas e sementes.",
    unit: "400 g",
    category: "Empório",
    price: "19.90",
    stock: 5,
    imageUrl: null,
    ...overrides,
  };
}
