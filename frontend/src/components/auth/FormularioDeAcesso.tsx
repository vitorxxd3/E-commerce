"use client";

import type { FormEvent } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Checkbox from "@mui/material/Checkbox";
import CircularProgress from "@mui/material/CircularProgress";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormHelperText from "@mui/material/FormHelperText";
import TextField from "@mui/material/TextField";
import type {
  AccessFormErrors,
  AccessFormField,
  AccessFormMode,
  AccessFormValues,
} from "@/utils/validacaoDeFormularios";
import { applyBrazilianPhoneMask } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, springEasing } from "@/theme/tokensDeDesign";
import { adminAccountEmail } from "@/store/contaSlice";
import {
  drawCheckmarkKeyframes,
  fadeSlideUpKeyframes,
  popScaleInKeyframes,
  shakeKeyframes,
} from "@/theme/animacoes";
import { IconeSetaParaDireita } from "@/components/icons/IconesDeTraco";
import { CampoDeSenhaComVisibilidade } from "./CampoDeSenhaComVisibilidade";
import { MedidorDeForcaDaSenha } from "./MedidorDeForcaDaSenha";

export type AccessSubmissionStatus = "idle" | "submitting" | "succeeded" | "recoveryEmailSent";

interface FormularioDeAcessoProps {
  mode: AccessFormMode;
  values: AccessFormValues;
  visibleErrors: AccessFormErrors;
  submissionStatus: AccessSubmissionStatus;
  invalidSubmitCount: number;
  onChangeMode: (mode: AccessFormMode) => void;
  onChangeValue: <Field extends keyof AccessFormValues>(field: Field, value: AccessFormValues[Field]) => void;
  onBlurField: (field: AccessFormField) => void;
  onSubmit: () => void;
  onRestart: () => void;
}

const titleByMode: Record<AccessFormMode, string> = {
  login: "Entrar na sua conta",
  signup: "Criar sua conta",
  forgotPassword: "Esqueci minha senha",
};

const subtitleByMode: Record<AccessFormMode, string> = {
  login: "Acompanhe seus pedidos e finalize compras mais rápido.",
  signup: "Leva menos de um minuto. Seus dados ficam só com a gente.",
  forgotPassword: "Informe o e-mail da conta e enviaremos um link para criar uma nova senha.",
};

const submitLabelByMode: Record<AccessFormMode, string> = {
  login: "Entrar",
  signup: "Criar conta",
  forgotPassword: "Enviar link",
};

const linkButtonStyle = {
  color: designColors.greenDeep,
  fontWeight: 500,
  fontSize: 14,
  borderRadius: "4px",
  minHeight: 32,
  "&:hover": { textDecoration: "underline", textUnderlineOffset: "3px" },
} as const;

function AbasEntrarOuCriarConta({ mode, onChangeMode }: { mode: AccessFormMode; onChangeMode: (mode: AccessFormMode) => void }) {
  const isSignup = mode === "signup";
  return (
    <Box
      role="tablist"
      aria-label="Acesso à conta"
      sx={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", p: "4px", borderRadius: 999, backgroundColor: "#E4EFE0" }}
    >
      <Box
        component="span"
        aria-hidden="true"
        sx={{
          position: "absolute",
          top: 4,
          bottom: 4,
          left: 4,
          width: "calc(50% - 4px)",
          borderRadius: 999,
          backgroundColor: designColors.surface,
          boxShadow: "0 6px 16px -6px rgba(16,41,26,.3)",
          transform: isSignup ? "translateX(100%)" : "none",
          transition: `transform .5s ${emphasizedEasing}`,
        }}
      />
      {(["login", "signup"] as const).map((tabMode) => (
        <ButtonBase
          key={tabMode}
          role="tab"
          id={`aba-${tabMode}`}
          aria-selected={mode === tabMode}
          aria-controls="painel-de-acesso"
          onClick={() => onChangeMode(tabMode)}
          sx={{
            position: "relative",
            zIndex: 1,
            minHeight: 40,
            borderRadius: 999,
            fontSize: 14,
            fontWeight: 500,
            color: mode === tabMode ? designColors.onGreen : designColors.textMuted,
            transition: "color .3s",
            "&:hover": { color: designColors.ink },
          }}
        >
          {tabMode === "login" ? "Entrar" : "Criar conta"}
        </ButtonBase>
      ))}
    </Box>
  );
}

function MensagemDeAcessoConfirmado({ mode, fullName, onRestart }: { mode: AccessFormMode; fullName: string; onRestart: () => void }) {
  const firstName = fullName.trim().split(/\s+/)[0];
  return (
    <Box
      role="status"
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 2.25,
        "& > :not(.access-confirmation-checkmark)": { animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing} both` },
        "& > :nth-of-type(2)": { animationDelay: ".1s" },
        "& > :nth-of-type(3)": { animationDelay: ".18s" },
        "& > :nth-of-type(n+4)": { animationDelay: ".26s" },
      }}
    >
      <Box
        component="span"
        className="access-confirmation-checkmark"
        sx={{
          width: 76,
          height: 76,
          borderRadius: "38px",
          backgroundColor: designColors.mintStrong,
          color: designColors.greenDeep,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          animation: `${popScaleInKeyframes} .55s ${springEasing}`,
          "& path": { strokeDasharray: 30, strokeDashoffset: 30, animation: `${drawCheckmarkKeyframes} .55s .2s cubic-bezier(.65,0,.35,1) forwards` },
        }}
      >
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </Box>
      <Box component="h2" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 38, fontWeight: 300, letterSpacing: "-0.03em" }}>
        {mode === "signup" ? "Conta criada!" : `Olá, ${firstName}!`}
      </Box>
      <Box component="p" sx={{ m: 0, fontSize: 16, lineHeight: 1.6, color: designColors.textMuted }}>
        {mode === "signup"
          ? "Tudo pronto. Agora é só escolher os produtos e finalizar a compra."
          : "Você entrou na sua conta. Seu carrinho continua do jeito que você deixou."}
      </Box>
      <Button
        component={NextLink}
        href="/"
        variant="contained"
        endIcon={<IconeSetaParaDireita />}
        sx={{ alignSelf: "stretch", minHeight: 48, "&:hover .MuiButton-endIcon": { transform: "translateX(4px)" } }}
      >
        Ir para a loja
      </Button>
      <ButtonBase onClick={onRestart} sx={linkButtonStyle}>
        Voltar ao formulário
      </ButtonBase>
    </Box>
  );
}

export function FormularioDeAcesso({
  mode,
  values,
  visibleErrors,
  submissionStatus,
  invalidSubmitCount,
  onChangeMode,
  onChangeValue,
  onBlurField,
  onSubmit,
  onRestart,
}: FormularioDeAcessoProps) {
  const isSubmitting = submissionStatus === "submitting";
  const errorCount = Object.keys(visibleErrors).length;

  if (submissionStatus === "succeeded") {
    return <MensagemDeAcessoConfirmado mode={mode} fullName={values.fullName} onRestart={onRestart} />;
  }

  const submitForm = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  const textFieldPropsFor = (field: AccessFormField) => ({
    id: `campo-${field}`,
    error: Boolean(visibleErrors[field]),
    helperText: visibleErrors[field],
    onBlur: () => onBlurField(field),
  });

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
      {mode !== "forgotPassword" && <AbasEntrarOuCriarConta mode={mode} onChangeMode={onChangeMode} />}
      <Box
        id="painel-de-acesso"
        role="tabpanel"
        aria-labelledby={mode === "signup" ? "aba-signup" : "aba-login"}
        key={mode}
        sx={{ display: "flex", flexDirection: "column", gap: 1.5, animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing}` }}
      >
        <div>
          <Box component="h2" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 26, fontWeight: 300, letterSpacing: "-0.03em" }}>
            {titleByMode[mode]}
          </Box>
          <Box component="p" sx={{ m: "2px 0 0", fontSize: 14, lineHeight: 1.5, color: designColors.textMuted }}>
            {subtitleByMode[mode]}
          </Box>
        </div>

        {submissionStatus === "recoveryEmailSent" ? (
          <>
            <Box component="p" role="status" sx={{ m: 0, p: "10px 12px", borderRadius: "12px", backgroundColor: designColors.mint, color: designColors.inkSoft, fontSize: 14, lineHeight: 1.5 }}>
              Se existir uma conta com <strong>{values.email}</strong>, você vai receber um link para criar uma nova senha.
            </Box>
            <Button variant="contained" onClick={() => onChangeMode("login")}>
              Voltar para o login
            </Button>
          </>
        ) : (
          <Box
            component="form"
            noValidate
            onSubmit={submitForm}
            key={invalidSubmitCount}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1.25,
              animation: invalidSubmitCount > 0 ? `${shakeKeyframes} .45s cubic-bezier(.36,.07,.19,.97)` : "none",
            }}
          >
            {invalidSubmitCount > 0 && errorCount > 0 && (
              <Box
                component="p"
                role="alert"
                sx={{ m: 0, p: "9px 12px", borderRadius: "14px", border: `1px solid ${designColors.dangerBorder}`, backgroundColor: designColors.dangerBackground, color: designColors.dangerText, fontSize: 14 }}
              >
                {errorCount === 1 ? "Falta corrigir 1 campo." : `Faltam corrigir ${errorCount} campos.`}
              </Box>
            )}

            {mode === "signup" && (
              <TextField
                {...textFieldPropsFor("fullName")}
                label="Nome completo"
                autoComplete="name"
                value={values.fullName}
                onChange={(event) => onChangeValue("fullName", event.target.value)}
              />
            )}
            <TextField
              {...textFieldPropsFor("email")}
              label="E-mail"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={values.email}
              onChange={(event) => onChangeValue("email", event.target.value)}
            />
            {mode === "signup" && (
              <TextField
                {...textFieldPropsFor("phone")}
                label="Celular com DDD"
                type="tel"
                autoComplete="tel"
                inputMode="numeric"
                value={values.phone}
                onChange={(event) => onChangeValue("phone", applyBrazilianPhoneMask(event.target.value))}
              />
            )}
            {mode !== "forgotPassword" && (
              <Box>
                <CampoDeSenhaComVisibilidade
                  {...textFieldPropsFor("password")}
                  label={mode === "signup" ? "Crie uma senha" : "Senha"}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                  value={values.password}
                  onChange={(event) => onChangeValue("password", event.target.value)}
                />
                {mode === "signup" && <MedidorDeForcaDaSenha password={values.password} />}
              </Box>
            )}
            {mode === "signup" && (
              <CampoDeSenhaComVisibilidade
                {...textFieldPropsFor("passwordConfirmation")}
                label="Repita a senha"
                autoComplete="new-password"
                value={values.passwordConfirmation}
                onChange={(event) => onChangeValue("passwordConfirmation", event.target.value)}
              />
            )}

            {mode === "login" && (
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }}>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={values.shouldStaySignedIn}
                      onChange={(event) => onChangeValue("shouldStaySignedIn", event.target.checked)}
                      sx={{ color: designColors.borderStrong, "&.Mui-checked": { color: designColors.greenDeep } }}
                    />
                  }
                  label="Manter conectado"
                  slotProps={{ typography: { sx: { fontSize: 13, color: designColors.inkSoft } } }}
                />
                <ButtonBase type="button" onClick={() => onChangeMode("forgotPassword")} sx={linkButtonStyle}>
                  Esqueci minha senha
                </ButtonBase>
              </Box>
            )}

            {mode === "signup" && (
              <Box>
                <FormControlLabel
                  sx={{ alignItems: "flex-start" }}
                  control={
                    <Checkbox
                      checked={values.hasAcceptedTerms}
                      onChange={(event) => onChangeValue("hasAcceptedTerms", event.target.checked)}
                      sx={{ pt: 0.5, color: visibleErrors.hasAcceptedTerms ? designColors.dangerStrong : designColors.borderStrong, "&.Mui-checked": { color: designColors.greenDeep } }}
                      slotProps={{ input: { "aria-invalid": Boolean(visibleErrors.hasAcceptedTerms), "aria-describedby": "erro-dos-termos" } }}
                    />
                  }
                  label="Li e aceito os termos de uso e a política de privacidade do ótimo."
                  slotProps={{ typography: { sx: { fontSize: 13, lineHeight: 1.45, color: designColors.inkSoft, pt: "9px" } } }}
                />
                {visibleErrors.hasAcceptedTerms && (
                  <FormHelperText error id="erro-dos-termos">
                    {visibleErrors.hasAcceptedTerms}
                  </FormHelperText>
                )}
              </Box>
            )}

            <Button type="submit" variant="contained" disabled={isSubmitting} sx={{ mt: 0.5, minHeight: 48 }}>
              {isSubmitting && <CircularProgress size={18} thickness={5} sx={{ color: designColors.onGreen }} />}
              {submitLabelByMode[mode]}
            </Button>
          </Box>
        )}

        {mode === "forgotPassword" && (
          <ButtonBase onClick={() => onChangeMode("login")} sx={{ ...linkButtonStyle, alignSelf: "flex-start" }}>
            ← Voltar para o login
          </ButtonBase>
        )}
        {mode === "login" && (
          <Box component="p" sx={{ m: 0, p: "10px 12px", borderRadius: "12px", backgroundColor: designColors.mint, color: designColors.inkSoft, fontSize: 12.5, lineHeight: 1.5 }}>
            Para testar: qualquer e-mail válido e uma senha com 8 ou mais caracteres. Para administrar produtos, use{" "}
            <Box component="strong" sx={{ fontWeight: 600 }}>
              {adminAccountEmail}
            </Box>
            .
          </Box>
        )}
      </Box>
    </Box>
  );
}
