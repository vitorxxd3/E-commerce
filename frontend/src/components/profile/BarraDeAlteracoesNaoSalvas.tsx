import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import { designColors, emphasizedEasing } from "@/theme/tokensDeDesign";
import { slideUpFromBottomKeyframes } from "@/theme/animacoes";

interface BarraDeAlteracoesNaoSalvasProps {
  errorCount: number;
  isSaving: boolean;
  onDiscard: () => void;
  onSave: () => void;
}

export function BarraDeAlteracoesNaoSalvas({ errorCount, isSaving, onDiscard, onSave }: BarraDeAlteracoesNaoSalvasProps) {
  return (
    <Box
      role="region"
      aria-label="Alterações não salvas"
      sx={{
        position: "sticky",
        bottom: 20,
        zIndex: 5,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 2,
        p: "14px 14px 14px 22px",
        borderRadius: "22px",
        backgroundColor: designColors.footerBackground,
        boxShadow: "0 24px 50px -20px rgba(16,41,26,.6)",
        animation: `${slideUpFromBottomKeyframes} .5s ${emphasizedEasing}`,
      }}
    >
      <div>
        <Box component="p" sx={{ m: 0, fontSize: 15, fontWeight: 500, color: "#FFFFFF" }}>
          Você tem alterações não salvas
        </Box>
        <Box component="p" sx={{ m: "2px 0 0", fontSize: 13, color: errorCount > 0 ? "#FDA29B" : designColors.footerTextMuted }}>
          {errorCount > 0 ? `Corrija ${errorCount === 1 ? "1 campo" : `${errorCount} campos`} antes de salvar.` : "Confira e salve para atualizar seu perfil."}
        </Box>
      </div>
      <Box sx={{ display: "flex", gap: 1 }}>
        <Button
          onClick={onDiscard}
          sx={{ color: designColors.footerText, border: `1px solid ${designColors.footerButtonBorder}`, "&:hover": { backgroundColor: designColors.footerButtonHover, borderColor: designColors.mintAccent } }}
        >
          Descartar
        </Button>
        <Button variant="contained" onClick={onSave} disabled={isSaving}>
          {isSaving && <CircularProgress size={16} thickness={5} sx={{ color: designColors.onGreen }} />}
          {isSaving ? "Salvando…" : "Salvar alterações"}
        </Button>
      </Box>
    </Box>
  );
}
