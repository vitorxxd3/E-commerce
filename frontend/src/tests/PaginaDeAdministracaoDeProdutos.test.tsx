import { beforeEach, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PaginaDeAdministracaoDeProdutos } from "@/components/admin/PaginaDeAdministracaoDeProdutos";
import { demoAccountProfile, signIn } from "@/store/contaSlice";
import { createAppStore } from "@/store/configuracaoDaStore";
import { resetMockDatabase } from "@/api/apiSimulada";
import { mockSeedProducts } from "@/api/dadosIniciaisSimulados";
import { renderWithStoreAndTheme } from "./support/renderizacaoComLoja";

function renderAdministration({ isSignedIn = false }: { isSignedIn?: boolean } = {}) {
  const store = createAppStore();
  if (isSignedIn) store.dispatch(signIn(demoAccountProfile));
  return renderWithStoreAndTheme(<PaginaDeAdministracaoDeProdutos />, { store, products: mockSeedProducts });
}

beforeEach(() => {
  resetMockDatabase();
});

describe("PaginaDeAdministracaoDeProdutos", () => {
  it("abre para qualquer pessoa, mesmo sem login", () => {
    renderAdministration();
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Novo produto" })).toBeEnabled();
  });

  it("abre também para quem está com a conta conectada", () => {
    renderAdministration({ isSignedIn: true });
    expect(screen.getByRole("table")).toBeInTheDocument();
  });

  it("lista os produtos e filtra por nome", async () => {
    const user = userEvent.setup();
    renderAdministration();
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(mockSeedProducts.length + 1);

    await user.type(screen.getByPlaceholderText("Filtrar por nome"), "rucula");
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    expect(within(table).getByText("Rúcula")).toBeInTheDocument();
  });

  it("mostra os erros do formulário ao tentar salvar vazio", async () => {
    const user = userEvent.setup();
    renderAdministration();
    await user.click(screen.getByRole("button", { name: "Novo produto" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar produto" }));
    expect(within(dialog).getByLabelText(/Nome do produto/)).toHaveAttribute("aria-invalid", "true");
    expect(within(dialog).getByLabelText(/Preço/)).toHaveAttribute("aria-invalid", "true");
  });

  it("edita um produto e atualiza a tabela", async () => {
    const user = userEvent.setup();
    const { store } = renderAdministration();
    await user.click(screen.getByRole("button", { name: "Editar Abacate" }));
    const dialog = await screen.findByRole("dialog");
    const stockField = within(dialog).getByLabelText(/Estoque/);
    await user.clear(stockField);
    await user.type(stockField, "42");
    await user.click(within(dialog).getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => expect(store.getState().products.items.find((product) => product.id === 1)?.stock).toBe(42), { timeout: 3000 });
    expect(await screen.findByText("“Abacate” foi atualizado.")).toBeInTheDocument();
  });
});
