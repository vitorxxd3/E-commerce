const decimalPricePattern = /^\d{1,7}(\.\d{1,2})?$/;

export function parseDecimalPriceToCents(price: unknown): number | null {
  const priceText = typeof price === "number" && Number.isFinite(price) ? String(price) : typeof price === "string" ? price.trim() : "";
  if (!decimalPricePattern.test(priceText)) return null;
  const [wholePart, fractionPart = ""] = priceText.split(".");
  return Number.parseInt(wholePart, 10) * 100 + Number.parseInt(fractionPart.padEnd(2, "0"), 10);
}

export function convertCentsToDecimalPrice(cents: number | string | bigint): string {
  const centsAsBigInt = BigInt(cents);
  const wholePart = centsAsBigInt / 100n;
  const fractionPart = (centsAsBigInt % 100n).toString().padStart(2, "0");
  return `${wholePart}.${fractionPart}`;
}
