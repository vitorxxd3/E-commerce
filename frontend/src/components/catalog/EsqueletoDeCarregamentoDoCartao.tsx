import Box from "@mui/material/Box";
import { designColors } from "@/theme/tokensDeDesign";
import { shimmerKeyframes } from "@/theme/animacoes";

const shimmeringBlockStyle = {
  borderRadius: "10px",
  background: `linear-gradient(90deg, ${designColors.borderSoft} 0%, #F8FBF6 50%, ${designColors.borderSoft} 100%)`,
  backgroundSize: "200% 100%",
  animation: `${shimmerKeyframes} 1.6s linear infinite`,
} as const;

export function EsqueletoDeCarregamentoDoCartao() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        backgroundColor: designColors.surface,
        border: `1px solid ${designColors.border}`,
        borderRadius: "22px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        minHeight: 300,
      }}
    >
      <Box sx={{ ...shimmeringBlockStyle, height: 128, m: "8px 8px 0", borderRadius: "16px" }} />
      <Box sx={{ p: "16px", display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Box sx={{ ...shimmeringBlockStyle, height: 16, width: "70%" }} />
        <Box sx={{ ...shimmeringBlockStyle, height: 12, width: "30%" }} />
        <Box sx={{ ...shimmeringBlockStyle, height: 22, width: "45%" }} />
        <Box sx={{ ...shimmeringBlockStyle, height: 44, borderRadius: 999, mt: 1 }} />
      </Box>
    </Box>
  );
}
