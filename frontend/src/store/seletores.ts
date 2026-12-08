import { createSelector } from "@reduxjs/toolkit";
import { convertDecimalPriceToCents } from "@/utils/dinheiroEmCentavos";
import { removeAccentsAndLowercase } from "@/utils/formatacaoDeTexto";
import type { Product } from "@/types/modelosDaLoja";
import type { RootState } from "./configuracaoDaStore";

export const productCategoriesInDisplayOrder = [
  "Cereais e grãos",
  "Frutas e folhas",
  "Snacks",
  "Bebidas",
  "Laticínios",
  "Mercearia",
];

export const selectAllProducts = (state: RootState) => state.products.items;
export const selectCartLines = (state: RootState) => state.cart.lines;
export const selectSearchQuery = (state: RootState) => state.shopInterface.searchQuery;
export const selectSelectedCategory = (state: RootState) => state.shopInterface.selectedCategory;
export const selectCurrentProductPage = (state: RootState) => state.shopInterface.currentProductPage;

export const productsPerPage = 8;

export const selectProductsById = createSelector([selectAllProducts], (products) => {
  return new Map(products.map((product) => [product.id, product]));
});

export const selectCartQuantityByProductId = createSelector([selectCartLines], (cartLines) => {
  return new Map(cartLines.map((line) => [line.productId, line.quantity]));
});

export interface DetailedCartLine {
  product: Product;
  quantity: number;
  unitPriceInCents: number;
  subtotalInCents: number;
  hasReachedStockLimit: boolean;
}

export const selectDetailedCartLines = createSelector([selectCartLines, selectProductsById], (cartLines, productsById) => {
  return cartLines.flatMap<DetailedCartLine>((line) => {
    const product = productsById.get(line.productId);
    if (!product) return [];
    const unitPriceInCents = convertDecimalPriceToCents(product.price);
    return [
      {
        product,
        quantity: line.quantity,
        unitPriceInCents,
        subtotalInCents: unitPriceInCents * line.quantity,
        hasReachedStockLimit: line.quantity >= product.stock,
      },
    ];
  });
});

export const selectCartTotalInCents = createSelector([selectDetailedCartLines], (detailedLines) => {
  return detailedLines.reduce((total, line) => total + line.subtotalInCents, 0);
});

export const selectCartItemCount = createSelector([selectCartLines], (cartLines) => {
  return cartLines.reduce((count, line) => count + line.quantity, 0);
});

export const selectProductsMatchingSearch = createSelector([selectAllProducts, selectSearchQuery], (products, searchQuery) => {
  const normalizedQuery = removeAccentsAndLowercase(searchQuery.trim());
  if (!normalizedQuery) return products;
  return products.filter((product) => removeAccentsAndLowercase(product.name).includes(normalizedQuery));
});

export const selectVisibleProducts = createSelector(
  [selectProductsMatchingSearch, selectSelectedCategory],
  (matchingProducts, selectedCategory) => {
    if (!selectedCategory) return matchingProducts;
    return matchingProducts.filter((product) => product.category === selectedCategory);
  },
);

export interface CategoryFilterOption {
  category: string | null;
  label: string;
  productCount: number;
}

export const selectCategoryFilterOptions = createSelector([selectProductsMatchingSearch], (matchingProducts) => {
  const options: CategoryFilterOption[] = [{ category: null, label: "Todos", productCount: matchingProducts.length }];
  for (const category of productCategoriesInDisplayOrder) {
    options.push({
      category,
      label: category,
      productCount: matchingProducts.filter((product) => product.category === category).length,
    });
  }
  return options;
});

export interface ProductPage {
  products: Product[];
  currentPage: number;
  pageCount: number;
  firstItemPosition: number;
  lastItemPosition: number;
  totalProductCount: number;
}

export function paginateProducts(products: Product[], requestedPage: number, pageSize = productsPerPage): ProductPage {
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize));
  const currentPage = Math.min(Math.max(1, requestedPage), pageCount);
  const startIndex = (currentPage - 1) * pageSize;
  const pageProducts = products.slice(startIndex, startIndex + pageSize);
  return {
    products: pageProducts,
    currentPage,
    pageCount,
    firstItemPosition: pageProducts.length ? startIndex + 1 : 0,
    lastItemPosition: startIndex + pageProducts.length,
    totalProductCount: products.length,
  };
}

export const selectVisibleProductPage = createSelector([selectVisibleProducts, selectCurrentProductPage], (visibleProducts, currentPage) =>
  paginateProducts(visibleProducts, currentPage),
);
