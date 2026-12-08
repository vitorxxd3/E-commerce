const shortMonthNames = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

function padWithZero(value: number, length = 2): string {
  return String(value).padStart(length, "0");
}

export function formatOrderDate(isoDate: string): string {
  const date = new Date(isoDate);
  return `${padWithZero(date.getDate())} ${shortMonthNames[date.getMonth()]} ${date.getFullYear()}, ${padWithZero(date.getHours())}:${padWithZero(date.getMinutes())}`;
}

export function formatOrderNumber(orderId: number): string {
  return padWithZero(orderId, 4);
}

export function formatProductCode(productId: number): string {
  return `#${padWithZero(productId)}`;
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

export function removeAccentsAndLowercase(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function getNameInitials(fullName: string): string {
  const nameParts = fullName.trim().split(/\s+/).filter(Boolean);
  if (nameParts.length === 0) return "?";
  const firstInitial = nameParts[0][0];
  const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1][0] : "";
  return `${firstInitial}${lastInitial}`.toUpperCase();
}

export function keepOnlyDigits(text: string): string {
  return text.replace(/\D/g, "");
}

export function applyBrazilianPhoneMask(value: string): string {
  const digits = keepOnlyDigits(value).slice(0, 11);
  if (!digits.length) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function applyPostalCodeMask(value: string): string {
  const digits = keepOnlyDigits(value).slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function isValidEmailAddress(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}
