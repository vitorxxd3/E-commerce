export function convertDecimalPriceToCents(price: string | number): number {
  const priceText = typeof price === "number" ? price.toFixed(2) : price.trim();
  const isNegative = priceText.startsWith("-");
  const [wholePart, fractionPart = ""] = priceText.replace("-", "").split(".");
  const cents = Number(wholePart || "0") * 100 + Number(`${fractionPart}00`.slice(0, 2));
  return isNegative ? -cents : cents;
}

export function convertCentsToDecimalPrice(cents: number): string {
  const isNegative = cents < 0;
  const absoluteCents = Math.abs(cents);
  const wholePart = Math.floor(absoluteCents / 100);
  const fractionPart = String(absoluteCents % 100).padStart(2, "0");
  return `${isNegative ? "-" : ""}${wholePart}.${fractionPart}`;
}

const brazilianRealFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatCentsAsBrazilianReal(cents: number): string {
  return brazilianRealFormatter.format(cents / 100);
}

export function formatDecimalPriceAsBrazilianReal(price: string): string {
  return formatCentsAsBrazilianReal(convertDecimalPriceToCents(price));
}
