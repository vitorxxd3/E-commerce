import { beforeEach, describe, expect, it } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PaginaDeAdministracaoDeProdutos } from "@/components/admin/PaginaDeAdministracaoDeProdutos";
import { demoAccountProfile, demoAdminAccountProfile, signIn } from "@/store/contaSlice";
import { createAppStore } from "@/store/configuracaoDaStore";
import { resetMockDatabase } from "@/api/apiSimulada";
import { mockSeedProducts } from "@/api/dadosIniciaisSimulados";
import { renderWithStoreAndTheme } from "./support/renderizacaoComLoja";

function renderAdministrationSignedInAs(profile: typeof demoAccountProfile) {
  const store = createAppStore();
  store.dispatch(signIn(profile));
  return renderWithStoreAndTheme(<PaginaDeAdministracaoDeProdutos />, { store, products: mockSeedProducts });
}

beforeEach(() => {
  resetMockDatabase();
});

describe("PaginaDeAdministracaoDeProdutos", () => {
  it("bloqueia quem não é administrador", () => {
    renderAdministrationSignedInAs(demoAccountProfile);
    expect(screen.getByRole("heading", { name: "Área restrita" })).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("lista os produtos para o administrador e filtra por nome", async () => {
    const user = userEvent.setup();
    renderAdministrationSignedInAs(demoAdminAccountProfile);
    const table = screen.getByRole("table");
    expect(within(table).getAllByRole("row")).toHaveLength(mockSeedProducts.length + 1);

    await user.type(screen.getByPlaceholderText("Filtrar por nome"), "cha verde");
    expect(within(table).getAllByRole("row")).toHaveLength(2);
    expect(within(table).getByText("Chá verde")).toBeInTheDocument();
  });

  it("mostra os erros do formulário ao tentar salvar vazio", async () => {
    const user = userEvent.setup();
    renderAdministrationSignedInAs(demoAdminAccountProfile);
    await user.click(screen.getByRole("button", { name: "Novo produto" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Cadastrar produto" }));
    expect(within(dialog).getByLabelText(/Nome do produto/)).toHaveAttribute("aria-invalid", "true");
    expect(within(dialog).getByLabelText(/Preço/)).toHaveAttribute("aria-invalid", "true");
  });

  it("edita um produto e atualiza a tabela", async () => {
    const user = userEvent.setup();
    const { store } = renderAdministrationSignedInAs(demoAdminAccountProfile);
    await user.click(screen.getByRole("button", { name: "Editar Abacate" }));
    const dialog = await screen.findByRole("dialog");
    const stockField = within(dialog).getByLabelText(/Estoque/);
    await user.clear(stockField);
    await user.type(stockField, "42");
    await user.click(within(dialog).getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => expect(store.getState().products.items.find((product) => product.id === 4)?.stock).toBe(42), { timeout: 3000 });
    expect(await screen.findByText("“Abacate” foi atualizado.")).toBeInTheDocument();
  });
});
