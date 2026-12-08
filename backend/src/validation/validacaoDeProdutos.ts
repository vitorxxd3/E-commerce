import { createValidationError } from "../errors/erroDaApi";
import { parseDecimalPriceToCents } from "../utils/dinheiroEmCentavos";

export interface ProductInput {
  name: string;
  description: string;
  unit: string;
  category: string;
  priceInCents: number;
  stock: number;
  imageUrl: string | null;
}

const maximumStock = 1_000_000;
const imageUrlPattern = /^(\/[\w\-./]+|https?:\/\/\S+)$/;

function readTrimmedText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

export function parseProductInput(body: unknown): ProductInput {
  const fields = (typeof body === "object" && body !== null ? body : {}) as Record<string, unknown>;
  const problems: string[] = [];

  const name = readTrimmedText(fields.name);
  const description = fields.description === undefined ? "" : readTrimmedText(fields.description);
  const unit = readTrimmedText(fields.unit);
  const category = readTrimmedText(fields.category);
  const priceInCents = parseDecimalPriceToCents(fields.price);
  const stock = fields.stock;
  const imageUrl = fields.imageUrl === undefined || fields.imageUrl === null ? "" : fields.imageUrl;

  if (!name) problems.push("\"name\" é obrigatório.");
  else if (name.length > 120) problems.push("\"name\" pode ter no máximo 120 caracteres.");
  if (fields.description !== undefined && typeof fields.description !== "string") problems.push("\"description\" precisa ser um texto.");
  else if (description.length > 1000) problems.push("\"description\" pode ter no máximo 1000 caracteres.");
  if (!unit) problems.push("\"unit\" é obrigatório.");
  else if (unit.length > 40) problems.push("\"unit\" pode ter no máximo 40 caracteres.");
  if (!category) problems.push("\"category\" é obrigatório.");
  else if (category.length > 60) problems.push("\"category\" pode ter no máximo 60 caracteres.");
  if (priceInCents === null || priceInCents <= 0) problems.push("\"price\" precisa ser um valor maior que zero, com até 2 casas decimais (ex.: \"19.90\").");
  if (typeof stock !== "number" || !Number.isInteger(stock) || stock < 0 || stock > maximumStock) {
    problems.push(`"stock" precisa ser um número inteiro entre 0 e ${maximumStock}.`);
  }

  if (typeof imageUrl !== "string") problems.push("\"imageUrl\" precisa ser um texto ou null.");
  else if (imageUrl.trim() && (imageUrl.trim().length > 300 || !imageUrlPattern.test(imageUrl.trim()))) {
    problems.push("\"imageUrl\" precisa ser um caminho começando com / ou um endereço http(s), com até 300 caracteres.");
  }

  if (problems.length > 0) {
    throw createValidationError("Os dados do produto são inválidos.", problems);
  }

  return {
    name,
    description,
    unit,
    category,
    priceInCents: priceInCents as number,
    stock: stock as number,
    imageUrl: (imageUrl as string).trim() || null,
  };
}

export function parseProductIdParameter(rawProductId: string): number {
  const productId = Number(rawProductId);
  if (!/^\d+$/.test(rawProductId) || !Number.isSafeInteger(productId) || productId <= 0) {
    throw createValidationError("O código do produto precisa ser um número inteiro positivo.");
  }
  return productId;
}
