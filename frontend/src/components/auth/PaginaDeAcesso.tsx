"use client";

import { useState } from "react";
import Box from "@mui/material/Box";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { adminAccountEmail, demoAccountProfile, demoAdminAccountProfile, signIn } from "@/store/contaSlice";
import type { AccountProfile } from "@/types/modelosDaLoja";
import {
  fieldsByAccessFormMode,
  validateAccessForm,
  type AccessFormErrors,
  type AccessFormField,
  type AccessFormMode,
  type AccessFormValues,
} from "@/utils/validacaoDeFormularios";
import { designColors } from "@/theme/tokensDeDesign";
import { PainelDeApresentacaoDoAcesso } from "./PainelDeApresentacaoDoAcesso";
import { FormularioDeAcesso, type AccessSubmissionStatus } from "./FormularioDeAcesso";

const emptyAccessFormValues: AccessFormValues = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  passwordConfirmation: "",
  hasAcceptedTerms: false,
  shouldStaySignedIn: true,
};

const simulatedSubmissionDelayInMilliseconds = 1100;

function buildProfileFromLoginEmail(email: string, lastKnownProfile: AccountProfile | null): AccountProfile {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === adminAccountEmail) return demoAdminAccountProfile;
  if (lastKnownProfile?.email.toLowerCase() === normalizedEmail) return { ...lastKnownProfile, role: "customer" };
  if (demoAccountProfile.email === normalizedEmail) return demoAccountProfile;
  const nameFromEmail = normalizedEmail
    .split("@")[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((namePart) => namePart.charAt(0).toUpperCase() + namePart.slice(1))
    .join(" ");
  return { ...demoAccountProfile, role: "customer", fullName: nameFromEmail || "Cliente", email: normalizedEmail };
}

function pickVisibleErrors(
  allErrors: AccessFormErrors,
  touchedFields: Partial<Record<AccessFormField, boolean>>,
  hasTriedToSubmit: boolean,
): AccessFormErrors {
  return Object.fromEntries(
    Object.entries(allErrors).filter(([field]) => hasTriedToSubmit || touchedFields[field as AccessFormField]),
  );
}

export function PaginaDeAcesso() {
  const dispatch = useAppDispatch();
  const lastKnownProfile = useAppSelector((state) => state.account.signedInProfile);
  const [mode, setMode] = useState<AccessFormMode>("login");
  const [values, setValues] = useState<AccessFormValues>(emptyAccessFormValues);
  const [touchedFields, setTouchedFields] = useState<Partial<Record<AccessFormField, boolean>>>({});
  const [hasTriedToSubmit, setHasTriedToSubmit] = useState(false);
  const [invalidSubmitCount, setInvalidSubmitCount] = useState(0);
  const [submissionStatus, setSubmissionStatus] = useState<AccessSubmissionStatus>("idle");

  const allErrors = validateAccessForm(mode, values);
  const requiredFields = fieldsByAccessFormMode[mode];
  const validFieldCount = requiredFields.filter((field) => !allErrors[field]).length;
  const formProgressLevel = submissionStatus === "succeeded" ? 4 : Math.round((validFieldCount / requiredFields.length) * 4);

  const changeMode = (nextMode: AccessFormMode) => {
    setMode(nextMode);
    setTouchedFields({});
    setHasTriedToSubmit(false);
    setInvalidSubmitCount(0);
    setSubmissionStatus("idle");
  };

  const submitAccessForm = () => {
    if (submissionStatus === "submitting") return;
    if (Object.keys(allErrors).length > 0) {
      setHasTriedToSubmit(true);
      setInvalidSubmitCount((count) => count + 1);
      return;
    }
    setSubmissionStatus("submitting");
    window.setTimeout(() => {
      if (mode === "forgotPassword") {
        setSubmissionStatus("recoveryEmailSent");
        return;
      }
      const signedInProfile: AccountProfile =
        mode === "signup"
          ? {
              role: "customer",
              fullName: values.fullName.trim(),
              email: values.email.trim().toLowerCase(),
              phone: values.phone,
              address: { postalCode: "", street: "", number: "", complement: "", district: "", city: "", state: "SP" },
            }
          : buildProfileFromLoginEmail(values.email, lastKnownProfile);
      dispatch(signIn(signedInProfile));
      setValues((currentValues) => ({ ...currentValues, fullName: signedInProfile.fullName }));
      setSubmissionStatus("succeeded");
    }, simulatedSubmissionDelayInMilliseconds);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, 1fr)" },
        backgroundColor: designColors.pageBackground,
      }}
    >
      <PainelDeApresentacaoDoAcesso mode={mode} formProgressLevel={formProgressLevel} />
      <Box component="main" sx={{ display: "flex", alignItems: { xs: "flex-start", md: "center" }, justifyContent: "center", p: { xs: "32px 20px 48px", md: "28px 40px" } }}>
        <Box sx={{ width: { xs: "100%", sm: "min(100%, clamp(420px, 32vw, 540px))" } }}>
          <FormularioDeAcesso
            mode={mode}
            values={values}
            visibleErrors={pickVisibleErrors(allErrors, touchedFields, hasTriedToSubmit)}
            submissionStatus={submissionStatus}
            invalidSubmitCount={invalidSubmitCount}
            onChangeMode={changeMode}
            onChangeValue={(field, value) => setValues((currentValues) => ({ ...currentValues, [field]: value }))}
            onBlurField={(field) => setTouchedFields((currentTouched) => ({ ...currentTouched, [field]: true }))}
            onSubmit={submitAccessForm}
            onRestart={() => changeMode(mode)}
          />
        </Box>
      </Box>
    </Box>
  );
}
