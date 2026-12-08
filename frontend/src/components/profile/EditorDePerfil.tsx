"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import CircularProgress from "@mui/material/CircularProgress";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Snackbar from "@mui/material/Snackbar";
import TextField from "@mui/material/TextField";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { signOut, updateAccountProfile } from "@/store/contaSlice";
import type { AccountProfile } from "@/types/modelosDaLoja";
import {
  applyBrazilianPhoneMask,
  applyPostalCodeMask,
  getNameInitials,
  pluralize,
} from "@/utils/formatacaoDeTexto";
import { validateNewPassword, validatePasswordConfirmation } from "@/utils/validacaoDeFormularios";
import { designColors, displayFontFamily, emphasizedEasing, pageContainerStyle } from "@/theme/tokensDeDesign";
import { fadeSlideUpKeyframes } from "@/theme/animacoes";
import {
  IconeDeCadeado,
  IconeDeMarcadorDeMapa,
  IconeDePessoa,
  IconeDeSair,
  IconeDivisaParaDireita,
} from "@/components/icons/IconesDeTraco";
import { RevelarAoRolar } from "@/components/motion/RevelarAoRolar";
import { CampoDeSenhaComVisibilidade } from "@/components/auth/CampoDeSenhaComVisibilidade";
import { MedidorDeForcaDaSenha } from "@/components/auth/MedidorDeForcaDaSenha";
import {
  applyEditedProfileFields,
  describeEditedProfileFields,
  findEditedProfileFields,
  validateEditedProfileFields,
} from "@/utils/alteracoesDoPerfil";
import type { AddressFoundByPostalCode } from "@/api/buscaDeEnderecoPorCep";
import { BarraDeAlteracoesNaoSalvas } from "./BarraDeAlteracoesNaoSalvas";
import { useBuscaDeEnderecoPeloCep, type PostalCodeLookupStatus } from "./useBuscaDeEnderecoPeloCep";

const brazilianStateAbbreviations = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA", "MT", "MS", "MG", "PA", "PB", "PR",
  "PE", "PI", "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

const postalCodeLookupMessages: Record<PostalCodeLookupStatus, string | undefined> = {
  idle: undefined,
  searching: "Buscando o endereço...",
  found: "Endereço preenchido pelo CEP.",
  "not-found": "Não achamos esse CEP. Preencha o endereço à mão.",
  unavailable: "Não deu para buscar o CEP agora. Preencha o endereço à mão.",
};

function fillAddressFoundByPostalCode(currentAddress: AccountProfile["address"], foundAddress: AddressFoundByPostalCode): AccountProfile["address"] {
  return {
    ...currentAddress,
    street: foundAddress.street || currentAddress.street,
    district: foundAddress.district || currentAddress.district,
    city: foundAddress.city || currentAddress.city,
    state: brazilianStateAbbreviations.includes(foundAddress.state) ? foundAddress.state : currentAddress.state,
  };
}

interface PasswordChangeDraft {
  currentPassword: string;
  newPassword: string;
  newPasswordConfirmation: string;
}

const emptyPasswordChangeDraft: PasswordChangeDraft = { currentPassword: "", newPassword: "", newPasswordConfirmation: "" };

function validatePasswordChange(passwordDraft: PasswordChangeDraft): Record<string, string> {
  const isChangingPassword = Object.values(passwordDraft).some(Boolean);
  if (!isChangingPassword) return {};
  const errors: Record<string, string | undefined> = {
    currentPassword: passwordDraft.currentPassword.length < 8 ? "Informe sua senha atual." : undefined,
    newPassword: validateNewPassword(passwordDraft.newPassword),
    newPasswordConfirmation: validatePasswordConfirmation(passwordDraft.newPassword, passwordDraft.newPasswordConfirmation),
  };
  return Object.fromEntries(Object.entries(errors).filter((entry): entry is [string, string] => Boolean(entry[1])));
}

interface SecaoDoFormularioDePerfilProps {
  sectionId: string;
  title: string;
  description: string;
  delayInMilliseconds: number;
  children: ReactNode;
}

function SecaoDoFormularioDePerfil({ sectionId, title, description, delayInMilliseconds, children }: SecaoDoFormularioDePerfilProps) {
  return (
    <RevelarAoRolar
      component="section"
      id={sectionId}
      aria-labelledby={`${sectionId}-titulo`}
      delayInMilliseconds={delayInMilliseconds}
      sx={{
        scrollMarginTop: 96,
        p: { xs: 2.5, sm: 3.5 },
        backgroundColor: designColors.surface,
        border: `1px solid ${designColors.border}`,
        borderRadius: "24px",
        boxShadow: "0 1px 2px rgba(16,41,26,.04), 0 16px 40px -24px rgba(16,41,26,.18)",
        transition: "border-color .25s",
        "&:focus-within": { borderColor: designColors.mintBorder },
      }}
    >
      <Box component="h2" id={`${sectionId}-titulo`} sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 24, fontWeight: 400 }}>
        {title}
      </Box>
      <Box component="p" sx={{ m: "6px 0 20px", fontSize: 14, lineHeight: 1.5, color: designColors.textMuted }}>
        {description}
      </Box>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(6, minmax(0, 1fr))", gap: "12px 14px" }}>{children}</Box>
    </RevelarAoRolar>
  );
}

const sideNavigationLinkStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  gap: 1.5,
  width: "100%",
  minHeight: 46,
  px: 1.75,
  borderRadius: "14px",
  color: designColors.inkSoft,
  textDecoration: "none",
  fontSize: 15,
  transition: `background-color .15s, color .15s, transform .3s ${emphasizedEasing}`,
  "&:hover": { backgroundColor: designColors.mint, color: designColors.forest, transform: "translateX(4px)" },
} as const;

function MensagemParaEntrarAntesDeEditar() {
  return (
    <Box sx={{ maxWidth: 560, mx: "auto", p: "64px 24px", display: "flex", flexDirection: "column", gap: 2, alignItems: "flex-start" }}>
      <Box component="h1" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 40, fontWeight: 300 }}>
        Entre para ver seu perfil
      </Box>
      <Box component="p" sx={{ m: 0, color: designColors.textMuted }}>
        Faça login ou crie uma conta para editar seus dados e endereço de entrega.
      </Box>
      <Button component={NextLink} href="/entrar" variant="contained">
        Entrar ou criar conta
      </Button>
    </Box>
  );
}

export function EditorDePerfil() {
  const signedInProfile = useAppSelector((state) => state.account.signedInProfile);
  if (!signedInProfile) return <MensagemParaEntrarAntesDeEditar />;
  return <FormularioDeEdicaoDePerfil savedProfile={signedInProfile} />;
}

function FormularioDeEdicaoDePerfil({ savedProfile }: { savedProfile: AccountProfile }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const orderCount = useAppSelector((state) => state.orders.items.length);
  const [profileDraft, setProfileDraft] = useState<AccountProfile>(savedProfile);
  const [passwordDraft, setPasswordDraft] = useState<PasswordChangeDraft>(emptyPasswordChangeDraft);
  const [hasTriedToSave, setHasTriedToSave] = useState(false);
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [savedConfirmationText, setSavedConfirmationText] = useState<string | null>(null);

  useEffect(() => setProfileDraft(savedProfile), [savedProfile]);

  const completeAddressWithPostalCodeResult = useCallback((foundAddress: AddressFoundByPostalCode) => {
    setProfileDraft((currentDraft) => ({ ...currentDraft, address: fillAddressFoundByPostalCode(currentDraft.address, foundAddress) }));
    const addressNumberInput = document.getElementById("perfil-number");
    if (addressNumberInput instanceof HTMLInputElement && !addressNumberInput.value) window.setTimeout(() => addressNumberInput.focus(), 0);
  }, []);
  const { lookupStatus, lookUpPostalCode, cancelPostalCodeLookup } = useBuscaDeEnderecoPeloCep(completeAddressWithPostalCodeResult);

  const editedProfileFields = findEditedProfileFields(savedProfile, profileDraft);
  const isChangingPassword = Object.values(passwordDraft).some(Boolean);
  const fieldErrors: Record<string, string | undefined> = {
    ...validateEditedProfileFields(profileDraft, editedProfileFields),
    ...validatePasswordChange(passwordDraft),
  };
  const errorCount = Object.keys(fieldErrors).length;
  const hasUnsavedChanges = editedProfileFields.length > 0 || isChangingPassword;

  const visibleErrorFor = (field: string) => (hasTriedToSave || touchedFields[field] ? fieldErrors[field] : undefined);
  const markFieldAsTouched = (field: string) => setTouchedFields((currentTouched) => ({ ...currentTouched, [field]: true }));

  const profileFieldProps = (field: string) => ({
    id: `perfil-${field}`,
    error: Boolean(visibleErrorFor(field)),
    helperText: visibleErrorFor(field),
    onBlur: () => markFieldAsTouched(field),
  });

  const changeProfileValue = (field: keyof Omit<AccountProfile, "address">, value: string) =>
    setProfileDraft((currentDraft) => ({ ...currentDraft, [field]: value }));

  const changeAddressValue = (field: keyof AccountProfile["address"], value: string) =>
    setProfileDraft((currentDraft) => ({ ...currentDraft, address: { ...currentDraft.address, [field]: value } }));

  const changePostalCode = (typedPostalCode: string) => {
    const maskedPostalCode = applyPostalCodeMask(typedPostalCode);
    changeAddressValue("postalCode", maskedPostalCode);
    lookUpPostalCode(maskedPostalCode);
  };

  const postalCodeValidationError = visibleErrorFor("postalCode");
  const postalCodeHelperText = postalCodeValidationError ?? postalCodeLookupMessages[lookupStatus];

  const discardChanges = () => {
    cancelPostalCodeLookup();
    setProfileDraft(savedProfile);
    setPasswordDraft(emptyPasswordChangeDraft);
    setTouchedFields({});
    setHasTriedToSave(false);
  };

  const saveChanges = () => {
    if (errorCount > 0) {
      setHasTriedToSave(true);
      return;
    }
    setIsSaving(true);
    window.setTimeout(() => {
      const hasChangedPassword = Boolean(passwordDraft.newPassword);
      if (editedProfileFields.length > 0) {
        dispatch(updateAccountProfile(applyEditedProfileFields(savedProfile, profileDraft, editedProfileFields)));
      }
      setPasswordDraft(emptyPasswordChangeDraft);
      setTouchedFields({});
      setHasTriedToSave(false);
      setIsSaving(false);
      setSavedConfirmationText(describeEditedProfileFields(editedProfileFields, hasChangedPassword));
    }, 900);
  };

  return (
    <Box sx={{ ...pageContainerStyle, pt: { xs: 3, sm: 3.5 }, pb: { xs: 10, sm: 12 }, animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing}` }}>
      <Box component="nav" aria-label="Você está em" sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: 14, color: designColors.textSubtle, mb: 1.5 }}>
        <NextLink href="/">Início</NextLink>
        <IconeDivisaParaDireita size={14} />
        <span aria-current="page">Meu perfil</span>
      </Box>
      <Box component="h1" sx={{ m: "0 0 28px", fontFamily: displayFontFamily, fontSize: { xs: 40, md: "clamp(44px, 3.2vw, 60px)" }, fontWeight: 300, letterSpacing: "-0.03em" }}>
        Meu perfil
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: { xs: 3.5, xl: 5 }, alignItems: "flex-start" }}>
        <Box component="aside" sx={{ flex: "1 1 260px", maxWidth: { md: 320, xl: 380 }, display: "flex", flexDirection: "column", gap: 2, position: { md: "sticky" }, top: { md: 96 } }}>
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 1.75, backgroundColor: designColors.surface, border: `1px solid ${designColors.border}`, borderRadius: "24px" }}>
            <Box
              component="span"
              sx={{
                width: 72,
                height: 72,
                borderRadius: "36px",
                backgroundColor: designColors.green,
                color: designColors.onGreen,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: displayFontFamily,
                fontSize: 28,
                transition: `transform .5s ${emphasizedEasing}`,
                "&:hover": { transform: "rotate(-8deg) scale(1.06)" },
              }}
            >
              {getNameInitials(profileDraft.fullName || savedProfile.fullName)}
            </Box>
            <div>
              <Box component="p" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 22 }}>
                {savedProfile.fullName}
              </Box>
              <Box component="p" sx={{ m: "3px 0 0", fontSize: 14, color: designColors.textMuted, wordBreak: "break-all" }}>
                {savedProfile.email}
              </Box>
            </div>
            <NextLink href="/pedidos" style={{ fontSize: 14 }}>
              {pluralize(orderCount, "pedido feito", "pedidos feitos")}
            </NextLink>
          </Box>
          <Box component="nav" aria-label="Seções do perfil" sx={{ p: 1, backgroundColor: designColors.surface, border: `1px solid ${designColors.border}`, borderRadius: "24px" }}>
            <ButtonBase component="a" href="#dados" sx={sideNavigationLinkStyle}>
              <IconeDePessoa /> Dados pessoais
            </ButtonBase>
            <ButtonBase component="a" href="#endereco" sx={sideNavigationLinkStyle}>
              <IconeDeMarcadorDeMapa /> Endereço de entrega
            </ButtonBase>
            <ButtonBase component="a" href="#senha" sx={sideNavigationLinkStyle}>
              <IconeDeCadeado /> Senha
            </ButtonBase>
            <ButtonBase
              onClick={() => {
                dispatch(signOut());
                router.push("/entrar");
              }}
              sx={{ ...sideNavigationLinkStyle, color: designColors.danger, "&:hover": { backgroundColor: designColors.dangerBackground, color: designColors.danger, transform: "translateX(4px)" } }}
            >
              <IconeDeSair /> Sair da conta
            </ButtonBase>
          </Box>
        </Box>

        <Box sx={{ flex: "999 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: 2.5 }}>
          <SecaoDoFormularioDePerfil sectionId="dados" title="Dados pessoais" description="Usamos esses dados para identificar seus pedidos e falar com você." delayInMilliseconds={0}>
            <Box sx={{ gridColumn: "span 6" }}>
              <TextField {...profileFieldProps("fullName")} label="Nome completo" autoComplete="name" value={profileDraft.fullName} onChange={(event) => changeProfileValue("fullName", event.target.value)} />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 6", sm: "span 3" } }}>
              <TextField {...profileFieldProps("email")} label="E-mail" type="email" autoComplete="email" value={profileDraft.email} onChange={(event) => changeProfileValue("email", event.target.value)} />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 6", sm: "span 3" } }}>
              <TextField {...profileFieldProps("phone")} label="Celular com DDD" type="tel" inputMode="numeric" autoComplete="tel" value={profileDraft.phone} onChange={(event) => changeProfileValue("phone", applyBrazilianPhoneMask(event.target.value))} />
            </Box>
          </SecaoDoFormularioDePerfil>

          <SecaoDoFormularioDePerfil sectionId="endereco" title="Endereço de entrega" description="É para onde enviamos suas compras." delayInMilliseconds={80}>
            <Box sx={{ gridColumn: { xs: "span 6", sm: "span 2" } }}>
              <TextField
                {...profileFieldProps("postalCode")}
                helperText={postalCodeHelperText}
                label="CEP"
                inputMode="numeric"
                autoComplete="postal-code"
                value={profileDraft.address.postalCode}
                onChange={(event) => changePostalCode(event.target.value)}
                slotProps={{
                  input: {
                    endAdornment: lookupStatus === "searching" && (
                      <InputAdornment position="end">
                        <CircularProgress size={18} thickness={5} aria-label="Buscando o endereço" sx={{ color: designColors.green }} />
                      </InputAdornment>
                    ),
                  },
                  formHelperText: { role: "status", "aria-live": "polite" } as object,
                }}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 6", sm: "span 4" } }}>
              <TextField {...profileFieldProps("street")} label="Rua" autoComplete="address-line1" value={profileDraft.address.street} onChange={(event) => changeAddressValue("street", event.target.value)} />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 3", sm: "span 2" } }}>
              <TextField {...profileFieldProps("number")} label="Número" value={profileDraft.address.number} onChange={(event) => changeAddressValue("number", event.target.value)} />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 3", sm: "span 4" } }}>
              <TextField {...profileFieldProps("complement")} label="Complemento" autoComplete="address-line2" value={profileDraft.address.complement} onChange={(event) => changeAddressValue("complement", event.target.value)} />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 6", sm: "span 2" } }}>
              <TextField {...profileFieldProps("district")} label="Bairro" value={profileDraft.address.district} onChange={(event) => changeAddressValue("district", event.target.value)} />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 4", sm: "span 3" } }}>
              <TextField {...profileFieldProps("city")} label="Cidade" autoComplete="address-level2" value={profileDraft.address.city} onChange={(event) => changeAddressValue("city", event.target.value)} />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 2", sm: "span 1" } }}>
              <TextField select {...profileFieldProps("state")} label="UF" value={profileDraft.address.state} onChange={(event) => changeAddressValue("state", event.target.value)}>
                {brazilianStateAbbreviations.map((stateAbbreviation) => (
                  <MenuItem key={stateAbbreviation} value={stateAbbreviation}>
                    {stateAbbreviation}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </SecaoDoFormularioDePerfil>

          <SecaoDoFormularioDePerfil sectionId="senha" title="Senha" description="Deixe em branco para manter a senha atual." delayInMilliseconds={160}>
            <Box sx={{ gridColumn: "span 6" }}>
              <CampoDeSenhaComVisibilidade
                {...profileFieldProps("currentPassword")}
                label="Senha atual"
                autoComplete="current-password"
                value={passwordDraft.currentPassword}
                onChange={(event) => setPasswordDraft((currentDraft) => ({ ...currentDraft, currentPassword: event.target.value }))}
              />
            </Box>
            <Box sx={{ gridColumn: { xs: "span 6", sm: "span 3" } }}>
              <CampoDeSenhaComVisibilidade
                {...profileFieldProps("newPassword")}
                label="Nova senha"
                autoComplete="new-password"
                value={passwordDraft.newPassword}
                onChange={(event) => setPasswordDraft((currentDraft) => ({ ...currentDraft, newPassword: event.target.value }))}
              />
              {passwordDraft.newPassword && <MedidorDeForcaDaSenha password={passwordDraft.newPassword} labelPrefix="Força da nova senha" showRequirements={false} />}
            </Box>
            <Box sx={{ gridColumn: { xs: "span 6", sm: "span 3" } }}>
              <CampoDeSenhaComVisibilidade
                {...profileFieldProps("newPasswordConfirmation")}
                label="Repita a nova senha"
                autoComplete="new-password"
                value={passwordDraft.newPasswordConfirmation}
                onChange={(event) => setPasswordDraft((currentDraft) => ({ ...currentDraft, newPasswordConfirmation: event.target.value }))}
              />
            </Box>
          </SecaoDoFormularioDePerfil>

          {hasUnsavedChanges && (
            <BarraDeAlteracoesNaoSalvas errorCount={hasTriedToSave ? errorCount : 0} isSaving={isSaving} onDiscard={discardChanges} onSave={saveChanges} />
          )}
        </Box>
      </Box>

      <Snackbar
        open={savedConfirmationText !== null}
        autoHideDuration={3500}
        onClose={() => setSavedConfirmationText(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          severity="success"
          variant="filled"
          onClose={() => setSavedConfirmationText(null)}
          sx={{ borderRadius: "16px", backgroundColor: designColors.forest, color: "#FFFFFF", alignItems: "center" }}
        >
          <strong>Perfil atualizado.</strong> {savedConfirmationText}
        </Alert>
      </Snackbar>
    </Box>
  );
}
