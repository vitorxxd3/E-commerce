import { describe, expect, it } from "vitest";
import { createAppStore } from "@/store/configuracaoDaStore";
import { fetchProducts } from "@/store/produtosSlice";
import { changeSearchQuery, goToProductPage, selectCategory } from "@/store/interfaceDaLojaSlice";
import { setCartLineQuantity } from "@/store/carrinhoSlice";
import {
  paginateProducts,
  selectCartTotalInCents,
  selectProductsMatchingSearch,
  selectVisibleProductPage,
} from "@/store/seletores";
import { mockSeedProducts } from "@/api/dadosIniciaisSimulados";
import { buildTestProduct } from "./support/renderizacaoComLoja";

function createStoreWithSeedProducts() {
  const store = createAppStore();
  store.dispatch(fetchProducts.fulfilled(mockSeedProducts, "produtos-do-teste"));
  return store;
}

describe("busca de produtos por nome", () => {
  it("encontra produtos ignorando acentos e maiúsculas", () => {
    const store = createStoreWithSeedProducts();
    store.dispatch(changeSearchQuery("ACUCAR"));
    expect(selectProductsMatchingSearch(store.getState()).map((product) => product.name)).toEqual(["Granola sem açúcar"]);
  });

  it("volta para a primeira página ao mudar a busca", () => {
    const store = createStoreWithSeedProducts();
    store.dispatch(goToProductPage(2));
    store.dispatch(changeSearchQuery("chá"));
    expect(store.getState().shopInterface.currentProductPage).toBe(1);
  });
});

describe("paginação", () => {
  const twentyProducts = Array.from({ length: 20 }, (_, index) => buildTestProduct({ id: index + 1, name: `Produto ${index + 1}` }));

  it("divide os produtos em páginas", () => {
    const secondPage = paginateProducts(twentyProducts, 2, 8);
    expect(secondPage.pageCount).toBe(3);
    expect(secondPage.products.map((product) => product.id)).toEqual([9, 10, 11, 12, 13, 14, 15, 16]);
    expect(secondPage.firstItemPosition).toBe(9);
    expect(secondPage.lastItemPosition).toBe(16);
  });

  it("mantém a página dentro dos limites", () => {
    expect(paginateProducts(twentyProducts, 99, 8).currentPage).toBe(3);
    expect(paginateProducts(twentyProducts, 0, 8).currentPage).toBe(1);
    expect(paginateProducts([], 1, 8)).toMatchObject({ pageCount: 1, products: [], totalProductCount: 0 });
  });

  it("pagina os produtos visíveis da loja depois do filtro de categoria", () => {
    const store = createStoreWithSeedProducts();
    expect(selectVisibleProductPage(store.getState()).pageCount).toBe(2);
    store.dispatch(selectCategory("Bebidas"));
    const productPage = selectVisibleProductPage(store.getState());
    expect(productPage.pageCount).toBe(1);
    expect(productPage.totalProductCount).toBe(2);
  });
});

describe("total do carrinho", () => {
  it("soma em centavos com os preços vindos da API", () => {
    const store = createStoreWithSeedProducts();
    store.dispatch(setCartLineQuantity({ productId: 4, quantity: 3, availableStock: 18 }));
    store.dispatch(setCartLineQuantity({ productId: 10, quantity: 2, availableStock: 40 }));
    expect(selectCartTotalInCents(store.getState())).toBe(4530);
  });
});
