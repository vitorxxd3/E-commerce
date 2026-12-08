import NextLink from "next/link";
import Box from "@mui/material/Box";
import type { AccessFormMode } from "@/utils/validacaoDeFormularios";
import { designColors, displayFontFamily, emphasizedEasing, springEasing } from "@/theme/tokensDeDesign";
import { fadeSlideUpKeyframes, floatingTileKeyframes, meterWaveKeyframes, slowZoomKeyframes } from "@/theme/animacoes";
import { NomeDaMarca, SimboloDaMarca } from "@/components/layout/LogoDaMarca";

const headlineByMode: Record<AccessFormMode, string> = {
  login: "Que bom te ver de novo.",
  signup: "Sua despensa saudável começa aqui.",
  forgotPassword: "Vamos recuperar seu acesso.",
};

const signalLabels = ["Sem sinal", "Fraco", "Razoável", "Bom", "Ótimo"];

const signalHints = [
  "Preencha o formulário. As barras sobem conforme cada campo fica certo.",
  "Começou bem. Continue preenchendo.",
  "Metade do caminho. Falta pouco.",
  "Quase lá. Confira o que falta.",
  "Tudo certo. É só continuar.",
];

const meterBarHeights = ["40%", "62%", "82%", "100%"];

const decorativeFloatingTiles = [
  { imageUrl: "/produtos/morangos.webp", hue: 25, left: "62%", top: "10%", size: 88, rotation: -8, duration: 9, delay: 0 },
  { imageUrl: "/produtos/abacate.webp", hue: 135, left: "80%", top: "24%", size: 88, rotation: 6, duration: 11, delay: -3 },
  { imageUrl: "/produtos/laranja-pera.webp", hue: 70, left: "66%", top: "38%", size: 88, rotation: 10, duration: 10, delay: -6 },
  { imageUrl: "/produtos/mel-organico.webp", hue: 85, left: "84%", top: "52%", size: 88, rotation: -5, duration: 12, delay: -2 },
  { imageUrl: "/produtos/mirtilos.webp", hue: 260, left: "52%", top: "22%", size: 64, rotation: 12, duration: 8, delay: -4 },
];

interface PainelDeApresentacaoDoAcessoProps {
  mode: AccessFormMode;
  formProgressLevel: number;
}

export function PainelDeApresentacaoDoAcesso({ mode, formProgressLevel }: PainelDeApresentacaoDoAcessoProps) {
  return (
    <Box
      component="section"
      aria-label="Apresentação"
      sx={{
        position: "relative",
        overflow: "hidden",
        backgroundColor: designColors.footerBackground,
        color: designColors.footerText,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 3,
        p: { xs: "28px 24px 24px", md: "36px 56px 32px", xl: "48px 80px 40px" },
        minHeight: { xs: 360, md: "100vh" },
      }}
    >
      <Box
        component="img"
        src="/hero-folhas-desfocadas.jpg"
        alt=""
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.28,
          animation: `${slowZoomKeyframes} 20s ease-in-out infinite alternate`,
        }}
      />
      <Box
        aria-hidden="true"
        sx={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(165deg, rgba(14,59,33,.55) 0%, rgba(14,59,33,.92) 55%, #0E3B21 100%)",
        }}
      />
      <Box aria-hidden="true" sx={{ position: "absolute", inset: 0, display: { xs: "none", sm: "block" } }}>
        {decorativeFloatingTiles.map((tile) => (
          <Box
            key={tile.imageUrl}
            component="span"
            sx={{
              position: "absolute",
              left: tile.left,
              top: tile.top,
              width: tile.size,
              height: tile.size,
              borderRadius: tile.size > 70 ? "26px" : "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: displayFontFamily,
              fontWeight: 300,
              fontSize: tile.size > 70 ? 34 : 26,
              letterSpacing: "-0.03em",
              backgroundColor: `oklch(0.95 0.06 ${tile.hue})`,
              color: `oklch(0.42 0.12 ${tile.hue})`,
              boxShadow: "0 24px 40px -20px rgba(0,0,0,.55)",
              "--tile-rotation": `${tile.rotation}deg`,
              animation: `${floatingTileKeyframes} ${tile.duration}s ease-in-out ${tile.delay}s infinite`,
            }}
          >
            <Box component="img" src={tile.imageUrl} alt="" sx={{ width: "74%", height: "74%", objectFit: "contain", filter: "drop-shadow(0 6px 8px rgba(0,0,0,.25))" }} />
          </Box>
        ))}
      </Box>

      <Box
        component={NextLink}
        href="/"
        aria-label="ótimo, mercado saudável — voltar à loja"
        sx={{ position: "relative", display: "flex", alignItems: "center", gap: 1.25, textDecoration: "none", width: "fit-content" }}
      >
        <SimboloDaMarca size={38} />
        <NomeDaMarca tone="onDark" />
      </Box>

      <Box sx={{ position: "relative", display: "flex", flexDirection: "column", gap: 3.5, maxWidth: { xs: 460, xl: 640 } }}>
        <Box
          component="h1"
          key={mode}
          sx={{
            m: 0,
            fontFamily: displayFontFamily,
            fontSize: { xs: 34, md: "clamp(48px, 4vw, 80px)" },
            fontWeight: 300,
            lineHeight: 1.05,
            letterSpacing: "-0.035em",
            color: "#FFFFFF",
            textWrap: "balance",
            animation: `${fadeSlideUpKeyframes} .6s ${emphasizedEasing}`,
          }}
        >
          {headlineByMode[mode]}
        </Box>
        <Box sx={{ display: "flex", alignItems: "flex-end", gap: 3 }}>
          <Box
            component="span"
            key={formProgressLevel === 4 ? "complete" : "incomplete"}
            aria-hidden="true"
            sx={{ display: "flex", alignItems: "flex-end", gap: 1.5, height: { xs: 64, md: 132 } }}
          >
            {meterBarHeights.map((barHeight, barIndex) => {
              const isLit = barIndex < formProgressLevel;
              return (
                <Box
                  key={barHeight}
                  component="i"
                  sx={{
                    display: "block",
                    width: 30,
                    height: barHeight,
                    borderRadius: "10px",
                    transformOrigin: "bottom",
                    backgroundColor: isLit ? designColors.green : "rgba(255,255,255,.14)",
                    transform: isLit ? "scaleY(1)" : "scaleY(.9)",
                    transition: `background-color .5s ${emphasizedEasing}, transform .5s ${springEasing}`,
                    animation: formProgressLevel === 4 ? `${meterWaveKeyframes} 1.1s ${emphasizedEasing} ${barIndex * 0.08}s both` : "none",
                  }}
                />
              );
            })}
          </Box>
          <Box aria-live="polite" sx={{ pb: 0.5 }}>
            <Box component="p" sx={{ m: 0, fontSize: 13, color: designColors.footerTextMuted }}>
              Sinal do formulário
            </Box>
            <Box component="p" sx={{ m: "4px 0 0", fontFamily: displayFontFamily, fontSize: { xs: 24, md: 32 }, color: "#FFFFFF" }}>
              {signalLabels[formProgressLevel]}
            </Box>
          </Box>
        </Box>
        <Box component="p" sx={{ m: 0, fontSize: 15, lineHeight: 1.6, color: "#C9E6D2", maxWidth: "38ch", display: { xs: "none", md: "block" } }}>
          {signalHints[formProgressLevel]}
        </Box>
      </Box>

      <Box component="p" sx={{ position: "relative", m: 0, fontSize: 13, color: "#8FBF9E" }}>
        Projeto do teste técnico Remopt
      </Box>
    </Box>
  );
}
