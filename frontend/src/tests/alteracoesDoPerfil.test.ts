import { describe, expect, it } from "vitest";
import type { AccountProfile } from "@/types/modelosDaLoja";
import {
  applyEditedProfileFields,
  describeEditedProfileFields,
  findEditedProfileFields,
  validateEditedProfileFields,
} from "@/utils/alteracoesDoPerfil";

const savedProfile: AccountProfile = {
  role: "customer",
  fullName: "Marina Alves",
  email: "marina@exemplo.com",
  phone: "",
  address: { postalCode: "", street: "", number: "", complement: "", district: "", city: "", state: "SP" },
};

describe("edição de perfil só com o que mudou", () => {
  it("encontra apenas os campos editados", () => {
    const profileDraft = { ...savedProfile, address: { ...savedProfile.address, city: "Campinas" } };
    expect(findEditedProfileFields(savedProfile, profileDraft)).toEqual(["city"]);
  });

  it("não exige preencher os outros campos para salvar uma mudança", () => {
    const profileDraft = { ...savedProfile, address: { ...savedProfile.address, postalCode: "01310-100" } };
    const editedFields = findEditedProfileFields(savedProfile, profileDraft);
    expect(validateEditedProfileFields(profileDraft, editedFields)).toEqual({});
  });

  it("não bloqueia por campos antigos que já estavam vazios", () => {
    const profileDraft = { ...savedProfile, fullName: "Marina Souza" };
    const editedFields = findEditedProfileFields(savedProfile, profileDraft);
    expect(validateEditedProfileFields(profileDraft, editedFields)).toEqual({});
  });

  it("ainda confere o formato do que foi editado", () => {
    const profileDraft = { ...savedProfile, email: "marina@", address: { ...savedProfile.address, postalCode: "0131" } };
    const errors = validateEditedProfileFields(profileDraft, findEditedProfileFields(savedProfile, profileDraft));
    expect(Object.keys(errors).sort()).toEqual(["email", "postalCode"]);
  });

  it("grava só os campos editados, sem mexer no resto", () => {
    const profileDraft = { ...savedProfile, phone: "(11) 98888-7777", address: { ...savedProfile.address, number: " 42 " } };
    const updatedProfile = applyEditedProfileFields(savedProfile, profileDraft, findEditedProfileFields(savedProfile, profileDraft));
    expect(updatedProfile).toEqual({ ...savedProfile, phone: "(11) 98888-7777", address: { ...savedProfile.address, number: "42" } });
  });

  it("descreve o que foi atualizado", () => {
    expect(describeEditedProfileFields(["phone", "city", "street"], false)).toBe("Atualizamos: celular e endereço.");
    expect(describeEditedProfileFields([], true)).toBe("Atualizamos: senha.");
  });
});
