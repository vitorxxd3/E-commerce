import { keepOnlyDigits } from "@/utils/formatacaoDeTexto";

export interface AddressFoundByPostalCode {
  street: string;
  district: string;
  city: string;
  state: string;
}

interface ViaCepResponse {
  logradouro?: string;
  bairro?: string;
  localidade?: string;
  uf?: string;
  erro?: boolean | string;
}

const viaCepBaseUrl = "https://viacep.com.br/ws";
const postalCodeLookupTimeoutInMilliseconds = 6000;

export async function fetchAddressByPostalCode(postalCode: string, cancellationSignal?: AbortSignal): Promise<AddressFoundByPostalCode | null> {
  const postalCodeDigits = keepOnlyDigits(postalCode);
  if (postalCodeDigits.length !== 8) return null;

  const timeoutSignal = AbortSignal.timeout(postalCodeLookupTimeoutInMilliseconds);
  const response = await fetch(`${viaCepBaseUrl}/${postalCodeDigits}/json/`, {
    signal: cancellationSignal ? AbortSignal.any([cancellationSignal, timeoutSignal]) : timeoutSignal,
  });
  if (response.status === 400) return null;
  if (!response.ok) throw new Error(`A busca de CEP respondeu ${response.status}.`);

  const viaCepAddress = (await response.json()) as ViaCepResponse;
  if (viaCepAddress.erro === true || viaCepAddress.erro === "true") return null;

  return {
    street: viaCepAddress.logradouro?.trim() ?? "",
    district: viaCepAddress.bairro?.trim() ?? "",
    city: viaCepAddress.localidade?.trim() ?? "",
    state: viaCepAddress.uf?.trim().toUpperCase() ?? "",
  };
}
