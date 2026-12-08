import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CartaoDeProduto } from "@/components/catalog/CartaoDeProduto";
import { buildTestProduct, renderWithStoreAndTheme } from "./support/renderizacaoComLoja";

describe("CartaoDeProduto", () => {
  it("mostra nome, preço e estoque", () => {
    const product = buildTestProduct({ stock: 5 });
    renderWithStoreAndTheme(<CartaoDeProduto product={product} />, { products: [product] });
    expect(screen.getByText("Granola sem açúcar")).toBeInTheDocument();
    expect(screen.getAllByText(/19,90/).length).toBeGreaterThan(0);
    expect(screen.getByText("Só 5 restantes")).toBeInTheDocument();
  });

  it("mostra Esgotado e bloqueia a compra quando não há estoque", () => {
    const product = buildTestProduct({ stock: 0 });
    renderWithStoreAndTheme(<CartaoDeProduto product={product} />, { products: [product] });
    expect(screen.getByRole("button", { name: "Esgotado" })).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Adicionar/ })).not.toBeInTheDocument();
  });

  it("adiciona ao carrinho e não deixa passar do estoque", async () => {
    const user = userEvent.setup();
    const product = buildTestProduct({ stock: 2 });
    const { store } = renderWithStoreAndTheme(<CartaoDeProduto product={product} />, { products: [product] });

    await user.click(screen.getByRole("button", { name: "Adicionar Granola sem açúcar ao carrinho" }));
    expect(store.getState().cart.lines).toEqual([{ productId: 1, quantity: 1 }]);

    const increaseButton = screen.getByRole("button", { name: /Aumentar|Adicionar mais|mais uma/i });
    await user.click(increaseButton);
    expect(store.getState().cart.lines).toEqual([{ productId: 1, quantity: 2 }]);
    expect(increaseButton).toBeDisabled();
  });
});

describe("CartaoDeProduto com foto", () => {
  it("mostra a foto do produto no lugar das iniciais", () => {
    const product = buildTestProduct({ imageUrl: "/produtos/abacate.webp" });
    const { container } = renderWithStoreAndTheme(<CartaoDeProduto product={product} />, { products: [product] });
    expect(container.querySelector('img[src="/produtos/abacate.webp"]')).toBeInTheDocument();
  });
});
