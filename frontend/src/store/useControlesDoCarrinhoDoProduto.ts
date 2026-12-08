import { useCallback } from "react";
import type { Product } from "@/types/modelosDaLoja";
import { useAppDispatch, useAppSelector } from "./hooksTipados";
import { removeProductFromCart, setCartLineQuantity } from "./carrinhoSlice";
import { revealCartAfterProductAdded } from "./interfaceDaLojaSlice";

export interface ProductCartControls {
  quantityInCart: number;
  isSoldOut: boolean;
  isInCart: boolean;
  canIncrease: boolean;
  hasReachedStockLimit: boolean;
  addFirstUnitToCart: () => void;
  increaseQuantity: () => void;
  decreaseQuantity: () => void;
  removeFromCart: () => void;
}

export function useControlesDoCarrinhoDoProduto(product: Product): ProductCartControls {
  const dispatch = useAppDispatch();
  const quantityInCart = useAppSelector(
    (state) => state.cart.lines.find((line) => line.productId === product.id)?.quantity ?? 0,
  );

  const changeQuantity = useCallback(
    (quantity: number) => dispatch(setCartLineQuantity({ productId: product.id, quantity, availableStock: product.stock })),
    [dispatch, product.id, product.stock],
  );

  const isSoldOut = product.stock === 0;
  const hasReachedStockLimit = quantityInCart >= product.stock;

  return {
    quantityInCart,
    isSoldOut,
    isInCart: quantityInCart > 0,
    canIncrease: !hasReachedStockLimit,
    hasReachedStockLimit,
    addFirstUnitToCart: () => {
      if (isSoldOut) return;
      changeQuantity(1);
      dispatch(revealCartAfterProductAdded());
    },
    increaseQuantity: () => changeQuantity(quantityInCart + 1),
    decreaseQuantity: () => changeQuantity(quantityInCart - 1),
    removeFromCart: () => dispatch(removeProductFromCart(product.id)),
  };
}
