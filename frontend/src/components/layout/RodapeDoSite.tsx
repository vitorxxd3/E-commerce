"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useAppDispatch } from "@/store/hooksTipados";
import { openCartDrawer, selectCategory } from "@/store/interfaceDaLojaSlice";
import { productCategoriesInDisplayOrder } from "@/store/seletores";
import { designColors, displayFontFamily, emphasizedEasing, pageContainerStyle } from "@/theme/tokensDeDesign";
import { IconeSetaParaCima } from "@/components/icons/IconesDeTraco";
import { RevelarAoRolar } from "@/components/motion/RevelarAoRolar";
import { SimboloDaMarca, NomeDaMarca } from "./LogoDaMarca";

const footerLinkStyle = {
  minHeight: 40,
  display: "inline-flex",
  alignItems: "center",
  color: designColors.footerText,
  fontSize: 15,
  textDecoration: "none",
  fontFamily: "inherit",
  backgroundImage: `linear-gradient(${designColors.green}, ${designColors.green})`,
  backgroundRepeat: "no-repeat",
  backgroundPosition: "0 calc(100% - 8px)",
  backgroundSize: "0% 2px",
  transition: `color .15s, background-size .35s ${emphasizedEasing}, transform .3s ${emphasizedEasing}`,
  "&:hover": { color: "#FFFFFF", backgroundSize: "100% 2px", transform: "translateX(3px)" },
  "&:focus-visible": { outline: `2px solid ${designColors.mintAccent}`, outlineOffset: 3, borderRadius: "6px" },
} as const;

const footerColumnTitleStyle = {
  m: 0,
  mb: 1.25,
  fontSize: 13,
  fontWeight: 500,
  lineHeight: 1.2,
  color: designColors.mintAccent,
  letterSpacing: ".02em",
} as const;

const footerColumnStyle = {
  flex: "1 1 160px",
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
} as const;

const growingFooterBarHeights = ["clamp(40px, 6vw, 84px)", "clamp(64px, 10vw, 140px)", "clamp(90px, 14vw, 200px)"];

export function RodapeDoSite() {
  const dispatch = useAppDispatch();

  return (
    <Box
      component="footer"
      sx={{
        mt: 9,
        backgroundColor: designColors.footerBackground,
        color: designColors.footerText,
        borderRadius: "40px 40px 0 0",
        overflow: "hidden",
        "& ::selection": { background: designColors.mintAccent, color: designColors.footerBackground },
      }}
    >
      <Box sx={{ ...pageContainerStyle, pt: { xs: 7, md: 9, xl: 11 }, pb: 3.5 }}>
        <Box sx={{ display: "flex", flexWrap: "wrap", gap: "40px 48px" }}>
          <RevelarAoRolar sx={{ flex: "2 1 320px", maxWidth: { xs: 440, xl: 560 }, display: "flex", flexDirection: "column", gap: 2.25 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <SimboloDaMarca size={40} />
              <NomeDaMarca tone="onDark" size="large" />
            </Box>
            <Box
              component="p"
              sx={{
                m: 0,
                fontFamily: displayFontFamily,
                fontSize: 26,
                fontWeight: 300,
                lineHeight: 1.25,
                letterSpacing: "-0.02em",
                color: "#FFFFFF",
                textWrap: "balance",
              }}
            >
              Comida de verdade, do mercado para a sua mesa.
            </Box>
            <Box component="p" sx={{ m: 0, fontSize: 15, lineHeight: 1.6, color: designColors.footerTextMuted, maxWidth: "40ch" }}>
              Grãos, frutas, bebidas e lanches naturais com o estoque sempre à vista.
            </Box>
          </RevelarAoRolar>

          <RevelarAoRolar component="nav" aria-labelledby="rodape-loja" delayInMilliseconds={80} sx={footerColumnStyle}>
            <Box component="h2" id="rodape-loja" sx={footerColumnTitleStyle}>
              Loja
            </Box>
            <Box component={NextLink} href="/" sx={footerLinkStyle}>
              Início
            </Box>
            <Box component={NextLink} href="/#produtos" sx={footerLinkStyle}>
              Produtos
            </Box>
            <Box component={NextLink} href="/pedidos" sx={footerLinkStyle}>
              Meus pedidos
            </Box>
            <ButtonBase component={NextLink} href="/" onClick={() => dispatch(openCartDrawer())} sx={footerLinkStyle}>
              Carrinho
            </ButtonBase>
          </RevelarAoRolar>

          <RevelarAoRolar component="nav" aria-labelledby="rodape-categorias" delayInMilliseconds={160} sx={footerColumnStyle}>
            <Box component="h2" id="rodape-categorias" sx={footerColumnTitleStyle}>
              Categorias
            </Box>
            {productCategoriesInDisplayOrder.map((category) => (
              <Box
                key={category}
                component={NextLink}
                href="/#produtos"
                onClick={() => dispatch(selectCategory(category))}
                sx={footerLinkStyle}
              >
                {category}
              </Box>
            ))}
          </RevelarAoRolar>

          <RevelarAoRolar delayInMilliseconds={240} sx={footerColumnStyle}>
            <Box component="h2" sx={footerColumnTitleStyle}>
              Sobre o projeto
            </Box>
            {["Teste técnico Remopt", "Next.js, React e MUI", "Express e PostgreSQL", "Sobe com Docker Compose"].map((line) => (
              <Box
                key={line}
                component="p"
                sx={{ m: 0, minHeight: 40, display: "flex", alignItems: "center", fontSize: 15, color: designColors.footerTextMuted }}
              >
                {line}
              </Box>
            ))}
          </RevelarAoRolar>
        </Box>

        <RevelarAoRolar
          aria-hidden="true"
          sx={{
            mt: 7,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 3,
            "& .footer-growing-bar": {
              transformOrigin: "bottom",
              transform: "scaleY(.15)",
              transition: `transform 1.1s cubic-bezier(.34,1.56,.64,1)`,
            },
            "&[data-revealed='true'] .footer-growing-bar": { transform: "scaleY(1)" },
            "&:hover .footer-growing-bar:nth-of-type(1)": { transform: "scaleY(1.15)" },
            "&:hover .footer-growing-bar:nth-of-type(2)": { transform: "scaleY(.85)" },
            "&:hover .footer-growing-bar:nth-of-type(3)": { transform: "scaleY(1.06)" },
          }}
        >
          <Box
            component="span"
            sx={{
              fontFamily: displayFontFamily,
              fontWeight: 300,
              fontSize: "clamp(120px, 21vw, 380px)",
              lineHeight: 0.74,
              letterSpacing: "-0.06em",
              color: designColors.footerAccentDark,
              transition: `color .6s ${emphasizedEasing}`,
              "&:hover": { color: "#1C6B3B" },
            }}
          >
            ótimo
          </Box>
          <Box component="span" sx={{ display: "flex", alignItems: "flex-end", gap: "clamp(10px, 1.6vw, 22px)", pb: "6px" }}>
            {growingFooterBarHeights.map((barHeight, barIndex) => (
              <Box
                key={barHeight}
                component="i"
                className="footer-growing-bar"
                sx={{
                  display: "block",
                  width: "clamp(22px, 3.4vw, 48px)",
                  height: barHeight,
                  borderRadius: "14px",
                  backgroundColor: barIndex === 2 ? designColors.green : designColors.footerAccentDark,
                  transitionDelay: `${barIndex * 120}ms`,
                }}
              />
            ))}
          </Box>
        </RevelarAoRolar>

        <Box
          sx={{
            mt: 3.5,
            pt: 2.5,
            borderTop: `1px solid ${designColors.footerDivider}`,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
            fontSize: 13,
            color: designColors.footerTextMuted,
          }}
        >
          <span>© 2026 ótimo — mercado saudável. Projeto do teste técnico Remopt.</span>
          <ButtonBase
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              gap: 1,
              minHeight: 44,
              px: 2.25,
              borderRadius: 999,
              border: `1px solid ${designColors.footerButtonBorder}`,
              color: designColors.footerText,
              fontSize: 14,
              transition: "border-color .15s, background-color .15s",
              "& svg": { transition: `transform .35s ${emphasizedEasing}` },
              "&:hover": { borderColor: designColors.mintAccent, backgroundColor: designColors.footerButtonHover, color: "#FFFFFF" },
              "&:hover svg": { transform: "translateY(-3px)" },
            }}
          >
            Voltar ao topo
            <IconeSetaParaCima size={16} />
          </ButtonBase>
        </Box>
      </Box>
    </Box>
  );
}
