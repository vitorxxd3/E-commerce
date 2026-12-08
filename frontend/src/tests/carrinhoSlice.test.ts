import { describe, expect, it } from "vitest";
import {
  cartReducer,
  clearCart,
  fitCartToAvailableStock,
  removeProductFromCart,
  restoreCartLines,
  setCartLineQuantity,
} from "@/store/carrinhoSlice";
import { buildTestProduct } from "./support/renderizacaoComLoja";

const emptyCart = cartReducer(undefined, { type: "inicio" });

describe("carrinho", () => {
  it("adiciona um produto ao carrinho", () => {
    const cart = cartReducer(emptyCart, setCartLineQuantity({ productId: 1, quantity: 2, availableStock: 5 }));
    expect(cart.lines).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it("nunca deixa a quantidade passar do estoque", () => {
    const cart = cartReducer(emptyCart, setCartLineQuantity({ productId: 1, quantity: 9, availableStock: 3 }));
    expect(cart.lines).toEqual([{ productId: 1, quantity: 3 }]);
  });

  it("remove o item quando a quantidade chega a zero", () => {
    const cartWithItem = cartReducer(emptyCart, setCartLineQuantity({ productId: 1, quantity: 2, availableStock: 5 }));
    const cart = cartReducer(cartWithItem, setCartLineQuantity({ productId: 1, quantity: 0, availableStock: 5 }));
    expect(cart.lines).toEqual([]);
  });

  it("remove e esvazia o carrinho", () => {
    let cart = cartReducer(emptyCart, setCartLineQuantity({ productId: 1, quantity: 1, availableStock: 5 }));
    cart = cartReducer(cart, setCartLineQuantity({ productId: 2, quantity: 1, availableStock: 5 }));
    cart = cartReducer(cart, removeProductFromCart(1));
    expect(cart.lines).toEqual([{ productId: 2, quantity: 1 }]);
    expect(cartReducer(cart, clearCart()).lines).toEqual([]);
  });

  it("ajusta o carrinho ao estoque atualizado e tira o que esgotou", () => {
    let cart = cartReducer(emptyCart, setCartLineQuantity({ productId: 1, quantity: 4, availableStock: 10 }));
    cart = cartReducer(cart, setCartLineQuantity({ productId: 2, quantity: 2, availableStock: 10 }));
    cart = cartReducer(cart, fitCartToAvailableStock([buildTestProduct({ id: 1, stock: 2 }), buildTestProduct({ id: 2, stock: 0 })]));
    expect(cart.lines).toEqual([{ productId: 1, quantity: 2 }]);
  });

  it("ignora linhas inválidas ao restaurar o carrinho salvo", () => {
    const cart = cartReducer(
      emptyCart,
      restoreCartLines([
        { productId: 1, quantity: 2 },
        { productId: 2, quantity: -1 },
        { productId: 3, quantity: 1.5 },
      ]),
    );
    expect(cart.lines).toEqual([{ productId: 1, quantity: 2 }]);
  });
});
