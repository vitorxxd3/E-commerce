"use client";

import { useRef, type PointerEvent } from "react";
import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import { useAppDispatch } from "@/store/hooksTipados";
import { selectCategory } from "@/store/interfaceDaLojaSlice";
import { productCategoriesInDisplayOrder } from "@/store/seletores";
import { designColors, displayFontFamily, emphasizedEasing, pageContainerStyle } from "@/theme/tokensDeDesign";
import { fadeSlideUpKeyframes, floatingTileKeyframes, slowZoomKeyframes } from "@/theme/animacoes";
import { IconeSetaParaBaixo } from "@/components/icons/IconesDeTraco";

interface FloatingProductTile {
  imageUrl: string;
  hue: number;
  left: string;
  top: string;
  size: number;
  rotationInDegrees: number;
  floatDurationInSeconds: number;
  floatDelayInSeconds: number;
  parallaxDepth: number;
}

const floatingProductTiles: FloatingProductTile[] = [
  { imageUrl: "/produtos/morangos.webp", hue: 25, left: "12%", top: "14%", size: 88, rotationInDegrees: -8, floatDurationInSeconds: 9, floatDelayInSeconds: 0, parallaxDepth: 18 },
  { imageUrl: "/produtos/abacate.webp", hue: 135, left: "68%", top: "10%", size: 96, rotationInDegrees: 6, floatDurationInSeconds: 11, floatDelayInSeconds: -3, parallaxDepth: 28 },
  { imageUrl: "/produtos/laranja-pera.webp", hue: 70, left: "58%", top: "58%", size: 84, rotationInDegrees: 10, floatDurationInSeconds: 10, floatDelayInSeconds: -6, parallaxDepth: 22 },
  { imageUrl: "/produtos/mel-organico.webp", hue: 85, left: "18%", top: "64%", size: 76, rotationInDegrees: -5, floatDurationInSeconds: 12, floatDelayInSeconds: -2, parallaxDepth: 14 },
  { imageUrl: "/produtos/mirtilos.webp", hue: 260, left: "40%", top: "32%", size: 64, rotationInDegrees: 12, floatDurationInSeconds: 8, floatDelayInSeconds: -4, parallaxDepth: 36 },
];

function enterAnimationWithDelay(delayInSeconds: number) {
  return { animation: `${fadeSlideUpKeyframes} .8s ${emphasizedEasing} ${delayInSeconds}s both` };
}

function ImagemComBlocosFlutuantes() {
  const sceneRef = useRef<HTMLDivElement | null>(null);

  const moveTilesWithPointer = (event: PointerEvent<HTMLDivElement>) => {
    const scene = sceneRef.current;
    if (!scene) return;
    const bounds = scene.getBoundingClientRect();
    const horizontalOffset = (event.clientX - bounds.left) / bounds.width - 0.5;
    const verticalOffset = (event.clientY - bounds.top) / bounds.height - 0.5;
    scene.style.setProperty("--pointer-x", horizontalOffset.toFixed(3));
    scene.style.setProperty("--pointer-y", verticalOffset.toFixed(3));
  };

  const resetTilesPosition = () => {
    sceneRef.current?.style.setProperty("--pointer-x", "0");
    sceneRef.current?.style.setProperty("--pointer-y", "0");
  };

  return (
    <Box
      ref={sceneRef}
      onPointerMove={moveTilesWithPointer}
      onPointerLeave={resetTilesPosition}
      sx={{
        position: "relative",
        height: { xs: 340, md: "clamp(460px, 36vw, 680px)" },
        borderRadius: "32px",
        overflow: "hidden",
        backgroundColor: "#E6F2DF",
        "--pointer-x": "0",
        "--pointer-y": "0",
        "--tile-scale": { xs: "1", lg: "1.15", xl: "1.4" },
        ...enterAnimationWithDelay(0.15),
      }}
    >
      <Box
        component="img"
        src="/hero-folhas-desfocadas.jpg"
        alt="Foto desfocada de folhas verdes e frutas em luz suave"
        sx={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          display: "block",
          animation: `${slowZoomKeyframes} 18s ease-in-out infinite alternate`,
        }}
      />
      <Box aria-hidden="true" sx={{ position: "absolute", inset: 0 }}>
        {floatingProductTiles.map((tile) => (
          <Box
            key={tile.imageUrl}
            component="span"
            sx={{
              position: "absolute",
              left: tile.left,
              top: tile.top,
              transform: `translate3d(calc(var(--pointer-x) * ${tile.parallaxDepth}px), calc(var(--pointer-y) * ${tile.parallaxDepth}px), 0)`,
              transition: `transform .9s ${emphasizedEasing}`,
            }}
          >
            <Box
              component="span"
              sx={{
                width: `calc(${tile.size}px * var(--tile-scale))`,
                height: `calc(${tile.size}px * var(--tile-scale))`,
                borderRadius: `calc(${Math.round(tile.size * 0.3)}px * var(--tile-scale))`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: displayFontFamily,
                fontWeight: 300,
                fontSize: `calc(${Math.round(tile.size * 0.38)}px * var(--tile-scale))`,
                letterSpacing: "-0.03em",
                backgroundColor: `oklch(0.95 0.06 ${tile.hue} / .92)`,
                color: `oklch(0.42 0.12 ${tile.hue})`,
                boxShadow: "0 24px 40px -20px rgba(16,41,26,.45)",
                backdropFilter: "blur(4px)",
                "--tile-rotation": `${tile.rotationInDegrees}deg`,
                animation: `${floatingTileKeyframes} ${tile.floatDurationInSeconds}s ease-in-out ${tile.floatDelayInSeconds}s infinite`,
              }}
            >
              <Box component="img" src={tile.imageUrl} alt="" sx={{ width: "74%", height: "74%", objectFit: "contain", filter: "drop-shadow(0 6px 8px rgba(16,41,26,.22))" }} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function SecaoDeDestaque() {
  const dispatch = useAppDispatch();

  return (
    <Box
      component="section"
      aria-labelledby="titulo-destaque"
      sx={{
        ...pageContainerStyle,
        pt: { xs: 4, sm: 6, xl: 8 },
        pb: { xs: 2, sm: 3 },
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) minmax(0, 1.05fr)" },
        gap: { xs: 4, md: 6, xl: 10 },
        alignItems: "center",
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: { xs: 3, xl: 4 }, maxWidth: { xs: 760, xl: 920 } }}>
        <Box
          component="h1"
          id="titulo-destaque"
          sx={{
            m: 0,
            fontFamily: displayFontFamily,
            fontSize: { xs: 42, md: "clamp(52px, 4.6vw, 92px)" },
            fontWeight: 300,
            lineHeight: 1.04,
            letterSpacing: "-0.035em",
            textWrap: "balance",
            ...enterAnimationWithDelay(0),
          }}
        >
          Comida de verdade, do mercado para a sua mesa.
        </Box>
        <Box
          component="p"
          sx={{ m: 0, fontSize: { xs: 18, md: "clamp(18px, 1.25vw, 22px)" }, lineHeight: 1.6, color: designColors.textMuted, maxWidth: "46ch", ...enterAnimationWithDelay(0.08) }}
        >
          Frutas, verduras, castanhas e mel com o estoque sempre à vista. Escolha, ajuste as quantidades e finalize em poucos
          cliques.
        </Box>
        <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", ...enterAnimationWithDelay(0.16) }}>
          <Button
            component={NextLink}
            href="#produtos"
            variant="contained"
            size="large"
            endIcon={<IconeSetaParaBaixo />}
            sx={{ "&:hover .MuiButton-endIcon": { transform: "translateY(3px)" } }}
          >
            Ver produtos
          </Button>
          <Button component={NextLink} href="/pedidos" variant="outlined" size="large" sx={{ px: 3 }}>
            Meus pedidos
          </Button>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25, pt: 1, ...enterAnimationWithDelay(0.24) }}>
          <Box component="p" sx={{ m: 0, fontSize: 14, color: designColors.textMuted }}>
            Comprar por categoria
          </Box>
          <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
            {productCategoriesInDisplayOrder.map((category, categoryIndex) => (
              <ButtonBase
                key={category}
                component={NextLink}
                href="#produtos"
                onClick={() => dispatch(selectCategory(category))}
                sx={{
                  minHeight: 40,
                  px: 2,
                  borderRadius: 999,
                  border: `1px solid ${designColors.borderStrong}`,
                  backgroundColor: designColors.surface,
                  color: designColors.inkSoft,
                  fontSize: 14,
                  textDecoration: "none",
                  animation: `${fadeSlideUpKeyframes} .6s ${emphasizedEasing} ${0.3 + categoryIndex * 0.05}s both`,
                  transition: `border-color .15s, background-color .2s, color .2s, transform .35s ${emphasizedEasing}`,
                  "&:hover": {
                    borderColor: designColors.green,
                    backgroundColor: designColors.mint,
                    color: designColors.forest,
                    transform: "translateY(-3px)",
                  },
                }}
              >
                {category}
              </ButtonBase>
            ))}
          </Box>
        </Box>
      </Box>
      <ImagemComBlocosFlutuantes />
    </Box>
  );
}
