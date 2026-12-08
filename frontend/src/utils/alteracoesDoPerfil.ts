import type { AccountAddress, AccountProfile } from "@/types/modelosDaLoja";
import { keepOnlyDigits } from "./formatacaoDeTexto";
import { validateEmail, validateFullName, validatePhone } from "./validacaoDeFormularios";

type PersonalProfileField = "fullName" | "email" | "phone";
type AddressProfileField = keyof AccountAddress;
export type EditableProfileField = PersonalProfileField | AddressProfileField;
export type ProfileFieldErrors = Partial<Record<EditableProfileField, string>>;

const personalProfileFields: PersonalProfileField[] = ["fullName", "email", "phone"];
const addressProfileFields: AddressProfileField[] = ["postalCode", "street", "number", "complement", "district", "city", "state"];

function readProfileFieldValue(profile: AccountProfile, field: EditableProfileField): string {
  return (personalProfileFields as string[]).includes(field)
    ? profile[field as PersonalProfileField]
    : profile.address[field as AddressProfileField];
}

export function findEditedProfileFields(savedProfile: AccountProfile, profileDraft: AccountProfile): EditableProfileField[] {
  return [...personalProfileFields, ...addressProfileFields].filter(
    (field) => readProfileFieldValue(profileDraft, field).trim() !== readProfileFieldValue(savedProfile, field).trim(),
  );
}

export function validateEditedProfileFields(profileDraft: AccountProfile, editedFields: EditableProfileField[]): ProfileFieldErrors {
  const errors: ProfileFieldErrors = {};
  if (editedFields.includes("fullName")) errors.fullName = validateFullName(profileDraft.fullName);
  if (editedFields.includes("email")) errors.email = validateEmail(profileDraft.email);
  if (editedFields.includes("phone")) errors.phone = validatePhone(profileDraft.phone);
  if (editedFields.includes("postalCode")) {
    const postalCodeDigitCount = keepOnlyDigits(profileDraft.address.postalCode).length;
    if (postalCodeDigitCount > 0 && postalCodeDigitCount !== 8) errors.postalCode = "O CEP tem 8 números.";
  }
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => Boolean(message))) as ProfileFieldErrors;
}

export function applyEditedProfileFields(
  savedProfile: AccountProfile,
  profileDraft: AccountProfile,
  editedFields: EditableProfileField[],
): AccountProfile {
  const updatedProfile: AccountProfile = { ...savedProfile, address: { ...savedProfile.address } };
  for (const field of editedFields) {
    const editedValue = readProfileFieldValue(profileDraft, field).trim();
    if ((personalProfileFields as string[]).includes(field)) {
      updatedProfile[field as PersonalProfileField] = field === "email" ? editedValue.toLowerCase() : editedValue;
    } else {
      updatedProfile.address[field as AddressProfileField] = editedValue;
    }
  }
  return updatedProfile;
}

const editedFieldGroupLabels: { label: string; fields: EditableProfileField[] }[] = [
  { label: "nome", fields: ["fullName"] },
  { label: "e-mail", fields: ["email"] },
  { label: "celular", fields: ["phone"] },
  { label: "endereço", fields: addressProfileFields },
];

export function describeEditedProfileFields(editedFields: EditableProfileField[], hasChangedPassword: boolean): string {
  const labels = editedFieldGroupLabels
    .filter((group) => group.fields.some((field) => editedFields.includes(field)))
    .map((group) => group.label);
  if (hasChangedPassword) labels.push("senha");
  if (labels.length === 0) return "Nada mudou no seu perfil.";
  const joinedLabels = labels.length === 1 ? labels[0] : `${labels.slice(0, -1).join(", ")} e ${labels[labels.length - 1]}`;
  return `Atualizamos: ${joinedLabels}.`;
}
