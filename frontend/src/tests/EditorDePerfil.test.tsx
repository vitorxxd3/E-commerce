import { fireEvent, screen, waitFor } from "@testing-library/react";
import { EditorDePerfil } from "@/components/profile/EditorDePerfil";
import { createAppStore } from "@/store/configuracaoDaStore";
import { signIn } from "@/store/contaSlice";
import { renderWithStoreAndTheme } from "./support/renderizacaoComLoja";

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));

function renderSignedInProfileEditor() {
  const store = createAppStore();
  store.dispatch(
    signIn({
      role: "customer",
      fullName: "Lucas Prado",
      email: "lucas@exemplo.com",
      phone: "",
      address: { postalCode: "", street: "", number: "", complement: "", district: "", city: "", state: "RJ" },
    }),
  );
  return renderWithStoreAndTheme(<EditorDePerfil />, { store });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("EditorDePerfil", () => {
  it("preenche rua, bairro, cidade e UF assim que o CEP é digitado por completo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ logradouro: "Praça da Sé", bairro: "Sé", localidade: "São Paulo", uf: "SP" })));
    renderSignedInProfileEditor();

    fireEvent.change(screen.getByLabelText("CEP"), { target: { value: "01001000" } });

    await waitFor(() => expect(screen.getByLabelText("Rua")).toHaveValue("Praça da Sé"));
    expect(screen.getByLabelText("CEP")).toHaveValue("01001-000");
    expect(screen.getByLabelText("Bairro")).toHaveValue("Sé");
    expect(screen.getByLabelText("Cidade")).toHaveValue("São Paulo");
    expect(screen.getByText("SP")).toBeInTheDocument();
    expect(screen.getByText("Endereço preenchido pelo CEP.")).toBeInTheDocument();
  });

  it("avisa e mantém o endereço digitado quando o CEP não existe", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ erro: "true" })));
    renderSignedInProfileEditor();

    fireEvent.change(screen.getByLabelText("Rua"), { target: { value: "Rua das Flores" } });
    fireEvent.change(screen.getByLabelText("CEP"), { target: { value: "99999999" } });

    expect(await screen.findByText("Não achamos esse CEP. Preencha o endereço à mão.")).toBeInTheDocument();
    expect(screen.getByLabelText("Rua")).toHaveValue("Rua das Flores");
  });
});
