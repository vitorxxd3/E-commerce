import type { Product } from "@/types/modelosDaLoja";
import { designColors } from "@/theme/tokensDeDesign";

const huesByCategory: Record<string, number> = {
  "Cereais e grãos": 80,
  "Frutas e folhas": 135,
  Snacks: 50,
  Bebidas: 95,
  Laticínios: 230,
  Mercearia: 70,
};

function hashText(text: string): number {
  let hash = 0;
  for (const character of text) hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  return hash;
}

export function getProductHue(product: Pick<Product, "name" | "category">): number {
  const categoryHue = huesByCategory[product.category] ?? 120;
  return categoryHue + ((hashText(product.name) % 30) - 15);
}

export function getProductSymbol(productName: string): string {
  const letters = productName.normalize("NFD").replace(/[^A-Za-z]/g, "");
  const firstLetter = letters.charAt(0).toUpperCase();
  const nextConsonant = letters.slice(1).match(/[bcdfghjklmnpqrstvwxyz]/i)?.[0] ?? letters.charAt(1);
  return `${firstLetter}${nextConsonant.toLowerCase()}`;
}

export interface ProductTileColors {
  background: string;
  foreground: string;
  accent: string;
}

export function getProductTileColors(product: Pick<Product, "name" | "category">, isSoldOut: boolean): ProductTileColors {
  if (isSoldOut) {
    return {
      background: "oklch(0.955 0.004 140)",
      foreground: "oklch(0.62 0.01 140)",
      accent: "oklch(0.8 0.01 140)",
    };
  }
  const hue = getProductHue(product);
  return {
    background: `oklch(0.95 0.06 ${hue})`,
    foreground: `oklch(0.42 0.12 ${hue})`,
    accent: `oklch(0.72 0.13 ${hue})`,
  };
}

export type StockLevel = 0 | 1 | 2 | 3 | 4;

export function getStockLevel(stock: number): StockLevel {
  if (stock === 0) return 0;
  if (stock <= 5) return 1;
  if (stock <= 12) return 2;
  if (stock <= 25) return 3;
  return 4;
}

export interface StockPresentation {
  label: string;
  textColor: string;
  barColor: string;
  level: StockLevel;
}

export function describeStock(stock: number): StockPresentation {
  const level = getStockLevel(stock);
  if (stock === 0) {
    return { label: "Sem estoque", textColor: designColors.textSubtle, barColor: designColors.green, level };
  }
  if (stock <= 5) {
    return {
      label: stock === 1 ? "Última unidade" : `Só ${stock} restantes`,
      textColor: designColors.warning,
      barColor: designColors.warningBar,
      level,
    };
  }
  return { label: `${stock} em estoque`, textColor: designColors.textMuted, barColor: designColors.green, level };
}

export interface ProductFact {
  label: string;
  value: string;
}

export function buildProductFacts(product: Product, formattedPricePerUnit: (cents: number) => string, priceInCents: number): ProductFact[] {
  const facts: ProductFact[] = [
    { label: "Categoria", value: product.category },
    { label: "Embalagem", value: product.unit },
  ];
  const packageSizeMatch = /^(\d+)\s*(g|ml)$/.exec(product.unit);
  if (packageSizeMatch) {
    const packageSize = Number(packageSizeMatch[1]);
    const pricePerKiloOrLiterInCents = Math.round((priceInCents * 1000) / packageSize);
    facts.push({
      label: packageSizeMatch[2] === "g" ? "Preço por kg" : "Preço por litro",
      value: formattedPricePerUnit(pricePerKiloOrLiterInCents),
    });
  }
  facts.push({ label: "Código", value: `#${String(product.id).padStart(2, "0")}` });
  return facts;
}
