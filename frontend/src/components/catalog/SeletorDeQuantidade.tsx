import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { designColors, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { badgeBumpKeyframes } from "@/theme/animacoes";
import { IconeDeMenos, IconeDeMais } from "@/components/icons/IconesDeTraco";

interface SeletorDeQuantidadeProps {
  productName: string;
  quantity: number;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
  hasError?: boolean;
  groupLabel?: string;
}

const stepperButtonStyle = {
  width: 42,
  height: 42,
  borderRadius: 999,
  color: designColors.forest,
  transition: `background-color .15s, transform .25s ${emphasizedEasing}`,
  "&:hover:not(:disabled)": { backgroundColor: designColors.mint },
  "&:active:not(:disabled)": { transform: "scale(.88)" },
  "&.Mui-disabled": { color: designColors.disabledIcon, cursor: "not-allowed", pointerEvents: "auto" },
} as const;

export function SeletorDeQuantidade({
  productName,
  quantity,
  canIncrease,
  onDecrease,
  onIncrease,
  hasError = false,
  groupLabel,
}: SeletorDeQuantidadeProps) {
  return (
    <Box
      role="group"
      aria-label={groupLabel ?? `Quantidade de ${productName}`}
      sx={{
        display: "inline-flex",
        alignItems: "center",
        height: 44,
        border: `1px solid ${hasError ? designColors.dangerStrong : designColors.borderStrong}`,
        borderRadius: 999,
        backgroundColor: designColors.surface,
        transition: "border-color .2s",
      }}
    >
      <ButtonBase onClick={onDecrease} aria-label={`Diminuir quantidade de ${productName}`} sx={stepperButtonStyle}>
        <IconeDeMenos size={16} />
      </ButtonBase>
      <Box
        component="output"
        key={quantity}
        aria-live="polite"
        sx={{
          minWidth: 26,
          textAlign: "center",
          fontWeight: 500,
          fontSize: 15,
          ...tabularNumbers,
          animation: `${badgeBumpKeyframes} .35s ${emphasizedEasing}`,
        }}
      >
        {quantity}
      </Box>
      <ButtonBase
        onClick={onIncrease}
        disabled={!canIncrease}
        aria-label={`Aumentar quantidade de ${productName}`}
        sx={stepperButtonStyle}
      >
        <IconeDeMais size={16} />
      </ButtonBase>
    </Box>
  );
}
