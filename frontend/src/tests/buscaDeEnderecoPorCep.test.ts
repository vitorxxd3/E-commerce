import { fetchAddressByPostalCode } from "@/api/buscaDeEnderecoPorCep";

function respondWith(status: number, body: unknown) {
  return vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("fetchAddressByPostalCode", () => {
  it("busca no ViaCEP só com os números do CEP e devolve rua, bairro, cidade e UF", async () => {
    const fetchMock = respondWith(200, { logradouro: "Praça da Sé", bairro: "Sé", localidade: "São Paulo", uf: "SP" });

    await expect(fetchAddressByPostalCode("01001-000")).resolves.toEqual({
      street: "Praça da Sé",
      district: "Sé",
      city: "São Paulo",
      state: "SP",
    });
    expect(fetchMock.mock.calls[0][0]).toBe("https://viacep.com.br/ws/01001000/json/");
  });

  it("devolve campos vazios quando o CEP é de uma cidade sem rua cadastrada", async () => {
    respondWith(200, { logradouro: "", bairro: "", localidade: "Borá", uf: "SP" });

    await expect(fetchAddressByPostalCode("19740-000")).resolves.toEqual({ street: "", district: "", city: "Borá", state: "SP" });
  });

  it("devolve null quando o CEP não existe", async () => {
    respondWith(200, { erro: "true" });

    await expect(fetchAddressByPostalCode("99999-999")).resolves.toBeNull();
  });

  it("não chama a API quando o CEP está incompleto", async () => {
    const fetchMock = respondWith(200, {});

    await expect(fetchAddressByPostalCode("0100")).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("lança erro quando o serviço de CEP está fora do ar", async () => {
    respondWith(503, {});

    await expect(fetchAddressByPostalCode("01001-000")).rejects.toThrow();
  });
});
