import Box from "@mui/material/Box";
import { designColors, displayFontFamily, emphasizedEasing } from "@/theme/tokensDeDesign";

interface SimboloDaMarcaProps {
  size?: number;
}

export function SimboloDaMarca({ size = 34 }: SimboloDaMarcaProps) {
  return (
    <Box
      component="svg"
      width={size}
      height={size}
      viewBox="0 0 34 34"
      aria-hidden="true"
      sx={{
        flex: "none",
        "& rect": { transformBox: "fill-box", transformOrigin: "bottom", transition: `transform .45s ${emphasizedEasing}` },
        "a:hover & rect:nth-of-type(1)": { transform: "scaleY(1.25)" },
        "a:hover & rect:nth-of-type(2)": { transform: "scaleY(.8)", transitionDelay: ".05s" },
        "a:hover & rect:nth-of-type(3)": { transform: "scaleY(1.1)", transitionDelay: ".1s" },
      }}
    >
      <circle cx="17" cy="17" r="17" fill={designColors.green} />
      <rect x="9" y="18" width="4" height="7" rx="2" fill={designColors.onGreen} />
      <rect x="15" y="14" width="4" height="11" rx="2" fill={designColors.onGreen} />
      <rect x="21" y="9" width="4" height="16" rx="2" fill={designColors.onGreen} />
    </Box>
  );
}

interface NomeDaMarcaProps {
  tone?: "onLight" | "onDark";
  size?: "regular" | "large";
}

export function NomeDaMarca({ tone = "onLight", size = "regular" }: NomeDaMarcaProps) {
  const isOnDark = tone === "onDark";
  return (
    <Box component="span" sx={{ display: "flex", flexDirection: "column", lineHeight: 1.05 }}>
      <Box
        component="span"
        sx={{
          fontFamily: displayFontFamily,
          letterSpacing: "-0.015em",
          fontSize: size === "large" ? 28 : 24,
          fontWeight: 500,
          color: isOnDark ? "#FFFFFF" : designColors.ink,
        }}
      >
        ótimo
      </Box>
      <Box
        component="span"
        sx={{ fontSize: size === "large" ? 13 : 12, color: isOnDark ? designColors.footerTextMuted : designColors.textMuted }}
      >
        mercado saudável
      </Box>
    </Box>
  );
}
