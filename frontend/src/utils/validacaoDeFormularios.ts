import { isValidEmailAddress, keepOnlyDigits } from "./formatacaoDeTexto";
import { convertDecimalPriceToCents } from "./dinheiroEmCentavos";

export type AccessFormMode = "login" | "signup" | "forgotPassword";

export interface AccessFormValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  passwordConfirmation: string;
  hasAcceptedTerms: boolean;
  shouldStaySignedIn: boolean;
}

export type AccessFormField = "fullName" | "email" | "phone" | "password" | "passwordConfirmation" | "hasAcceptedTerms";

export type AccessFormErrors = Partial<Record<AccessFormField, string>>;

export const fieldsByAccessFormMode: Record<AccessFormMode, AccessFormField[]> = {
  login: ["email", "password"],
  signup: ["fullName", "email", "phone", "password", "passwordConfirmation", "hasAcceptedTerms"],
  forgotPassword: ["email"],
};

export interface PasswordRequirementChecks {
  hasMinimumLength: boolean;
  hasNumber: boolean;
  hasUppercaseLetter: boolean;
  hasSymbolOrIsLong: boolean;
}

export function checkPasswordRequirements(password: string): PasswordRequirementChecks {
  return {
    hasMinimumLength: password.length >= 8,
    hasNumber: /\d/.test(password),
    hasUppercaseLetter: /[A-Z]/.test(password),
    hasSymbolOrIsLong: /[^A-Za-z0-9]/.test(password) || password.length >= 12,
  };
}

export function calculatePasswordStrengthScore(password: string): number {
  return Object.values(checkPasswordRequirements(password)).filter(Boolean).length;
}

export function validateFullName(fullName: string): string | undefined {
  if (!fullName.trim()) return "Informe seu nome completo.";
  if (fullName.trim().split(/\s+/).length < 2) return "Informe nome e sobrenome.";
  return undefined;
}

export function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Informe seu e-mail.";
  if (!isValidEmailAddress(email)) return "Confira o e-mail. Ele deve ficar assim: nome@dominio.com.";
  return undefined;
}

export function validatePhone(phone: string): string | undefined {
  const digitCount = keepOnlyDigits(phone).length;
  if (digitCount === 0) return "Informe seu celular com DDD.";
  if (digitCount < 10) return "Faltam números. Use DDD + número.";
  return undefined;
}

export function validateNewPassword(password: string): string | undefined {
  if (!password) return "Crie uma senha.";
  if (calculatePasswordStrengthScore(password) < 3) return "Use 8 ou mais caracteres, com um número e uma letra maiúscula.";
  return undefined;
}

export function validatePasswordConfirmation(password: string, passwordConfirmation: string): string | undefined {
  if (!passwordConfirmation) return "Repita a senha.";
  if (passwordConfirmation !== password) return "As senhas não são iguais.";
  return undefined;
}

export function validateAccessForm(mode: AccessFormMode, values: AccessFormValues): AccessFormErrors {
  const errors: AccessFormErrors = {};
  const emailError = validateEmail(values.email);
  if (emailError) errors.email = emailError;

  if (mode === "login" && values.password.length < 8) {
    errors.password = values.password ? "A senha tem pelo menos 8 caracteres." : "Informe sua senha.";
  }

  if (mode === "signup") {
    const fullNameError = validateFullName(values.fullName);
    const phoneError = validatePhone(values.phone);
    const passwordError = validateNewPassword(values.password);
    const confirmationError = validatePasswordConfirmation(values.password, values.passwordConfirmation);
    if (fullNameError) errors.fullName = fullNameError;
    if (phoneError) errors.phone = phoneError;
    if (passwordError) errors.password = passwordError;
    if (confirmationError) errors.passwordConfirmation = confirmationError;
    if (!values.hasAcceptedTerms) errors.hasAcceptedTerms = "Aceite os termos para continuar.";
  }

  return errors;
}

export interface ProductFormValues {
  name: string;
  description: string;
  unit: string;
  category: string;
  price: string;
  stock: string;
  imageUrl: string;
}

export type ProductFormErrors = Partial<Record<keyof ProductFormValues, string>>;

export function normalizePriceText(priceText: string): string {
  return priceText.trim().replace(/\s/g, "").replace(/^R\$/i, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
}

export function validateProductForm(values: ProductFormValues): ProductFormErrors {
  const errors: ProductFormErrors = {};
  if (!values.name.trim()) errors.name = "Informe o nome do produto.";
  else if (values.name.trim().length > 120) errors.name = "Use no máximo 120 caracteres.";
  if (!values.unit.trim()) errors.unit = "Informe a embalagem. Ex.: 500 g, unidade, 300 ml.";
  if (!values.category.trim()) errors.category = "Escolha uma categoria.";

  const normalizedPrice = normalizePriceText(values.price);
  if (!normalizedPrice) errors.price = "Informe o preço.";
  else if (!/^\d+(\.\d{1,2})?$/.test(normalizedPrice)) errors.price = "Use só números, com até 2 casas decimais. Ex.: 19,90";
  else if (convertDecimalPriceToCents(normalizedPrice) <= 0) errors.price = "O preço precisa ser maior que zero.";

  if (!values.stock.trim()) errors.stock = "Informe o estoque.";
  else if (!/^\d+$/.test(values.stock.trim())) errors.stock = "Use um número inteiro igual ou maior que zero.";

  const imageUrl = values.imageUrl.trim();
  if (imageUrl && (imageUrl.length > 300 || !/^(\/[\w\-./]+|https?:\/\/\S+)$/.test(imageUrl))) {
    errors.imageUrl = "Use um caminho como /produtos/abacate.webp ou um endereço https://.";
  }
  return errors;
}
