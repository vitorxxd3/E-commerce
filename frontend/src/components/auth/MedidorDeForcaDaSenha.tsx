import Box from "@mui/material/Box";
import { calculatePasswordStrengthScore, checkPasswordRequirements } from "@/utils/validacaoDeFormularios";
import { designColors, emphasizedEasing, springEasing, visuallyHiddenStyle } from "@/theme/tokensDeDesign";

const strengthLabels = ["muito fraca", "fraca", "média", "boa", "forte"];
const strengthColors = [designColors.textSubtle, designColors.danger, designColors.warning, designColors.greenDeep, designColors.greenDeep];
const strengthBarHeights = [5, 8, 10, 12];

interface MedidorDeForcaDaSenhaProps {
  password: string;
  labelPrefix?: string;
  showRequirements?: boolean;
}

export function MedidorDeForcaDaSenha({ password, labelPrefix = "Força da senha", showRequirements = true }: MedidorDeForcaDaSenhaProps) {
  const strengthScore = calculatePasswordStrengthScore(password);
  const requirementChecks = checkPasswordRequirements(password);
  const passwordRequirements = [
    { description: "8+ caracteres", isMet: requirementChecks.hasMinimumLength },
    { description: "um número", isMet: requirementChecks.hasNumber },
    { description: "uma maiúscula", isMet: requirementChecks.hasUppercaseLetter },
  ];

  return (
    <Box sx={{ mt: 0.75, ml: 0.5 }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, fontSize: 12.5, color: strengthColors[strengthScore], transition: "color .3s" }}>
        <Box component="span" aria-hidden="true" sx={{ display: "inline-flex", alignItems: "flex-end", gap: "2px", height: 12 }}>
          {strengthBarHeights.map((barHeight, barIndex) => (
            <Box
              key={barHeight}
              component="i"
              sx={{
                display: "block",
                width: 4,
                height: barHeight,
                borderRadius: "1.5px",
                backgroundColor: barIndex < strengthScore ? "currentColor" : designColors.stockBarEmpty,
                transform: barIndex < strengthScore ? "scaleY(1)" : "scaleY(.7)",
                transformOrigin: "bottom",
                transition: `background-color .3s, transform .4s ${springEasing}`,
              }}
            />
          ))}
        </Box>
        <span>
          {labelPrefix}: {strengthLabels[strengthScore]}
        </span>
      </Box>
      {showRequirements && (
        <Box component="ul" aria-label="Requisitos da senha" sx={{ listStyle: "none", m: "6px 0 0", p: 0, display: "flex", flexWrap: "wrap", gap: "4px 14px", fontSize: 12.5 }}>
          {passwordRequirements.map((requirement) => (
            <Box
              component="li"
              key={requirement.description}
              sx={{ display: "flex", alignItems: "center", gap: 0.75, color: requirement.isMet ? designColors.greenDeep : designColors.textSubtle, transition: "color .2s" }}
            >
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  width: 16,
                  height: 16,
                  borderRadius: "8px",
                  border: `1.5px solid ${requirement.isMet ? designColors.green : designColors.borderStrong}`,
                  backgroundColor: requirement.isMet ? designColors.green : "transparent",
                  color: requirement.isMet ? designColors.onGreen : "transparent",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: requirement.isMet ? "scale(1)" : "scale(.85)",
                  transition: `all .3s ${emphasizedEasing}`,
                }}
              >
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 12.5 4.5 4.5L19 7.5" />
                </svg>
              </Box>
              {requirement.description}
              <Box component="span" sx={visuallyHiddenStyle}>
                {requirement.isMet ? "(atendido)" : "(pendente)"}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
