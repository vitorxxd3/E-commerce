"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { selectProductsById } from "@/store/seletores";
import { showProductDetails } from "@/store/interfaceDaLojaSlice";
import { getProductHue, getProductSymbol } from "@/utils/aparenciaDoProduto";
import { designColors, displayFontFamily, emphasizedEasing, pageContainerStyle, tabularNumbers } from "@/theme/tokensDeDesign";
import { IconeSetaParaDireita, IconeSetaParaEsquerda } from "@/components/icons/IconesDeTraco";
import { RevelarAoRolar } from "@/components/motion/RevelarAoRolar";

interface FoodCuriosity {
  productId: number;
  fallbackProductName: string;
  fallbackImageUrl: string;
  title: string;
  text: string;
}

const foodCuriosities: FoodCuriosity[] = [
  { productId: 1, fallbackProductName: "Abacate", fallbackImageUrl: "/produtos/abacate.webp", title: "Abacate é fruta, e das grandes.", text: "Para a botânica, o abacate é uma baga: uma fruta carnosa com uma única semente." },
  { productId: 5, fallbackProductName: "Morangos", fallbackImageUrl: "/produtos/morangos.webp", title: "Os pontinhos do morango são as frutas.", text: "Cada pontinho por fora é um aquênio, o fruto de verdade, com uma semente dentro. A parte vermelha vem da base da flor." },
  { productId: 11, fallbackProductName: "Castanha de caju", fallbackImageUrl: "/produtos/castanha-de-caju.webp", title: "O caju é um pseudofruto.", text: "A fruta de verdade é a castanha. A parte suculenta que vira suco é o pedúnculo, que engrossa e cresce acima dela." },
  { productId: 12, fallbackProductName: "Amêndoas", fallbackImageUrl: "/produtos/amendoas.webp", title: "Amêndoa é parente do pêssego.", text: "As duas árvores são do mesmo gênero, Prunus. Na amendoeira, a polpa é fina e seca, e o que comemos é a semente." },
  { productId: 7, fallbackProductName: "Espinafre", fallbackImageUrl: "/produtos/espinafre.webp", title: "Um maço de espinafre encolhe muito.", text: "As folhas são cerca de 90% água. Ao refogar, a água sai e um maço cheio vira poucas colheradas." },
  { productId: 15, fallbackProductName: "Mel orgânico", fallbackImageUrl: "/produtos/mel-organico.webp", title: "Mel bem guardado dura anos.", text: "Com pouca água e acidez alta, o mel dificulta a vida dos micro-organismos. Se cristalizar, é natural: banho-maria resolve." },
];

const gapBetweenSlidesInPixels = 20;
const autoplayIntervalInMilliseconds = 7000;

const carouselArrowButtonStyle = {
  position: "absolute",
  top: "50%",
  zIndex: 2,
  width: 56,
  height: 56,
  mt: "-28px",
  borderRadius: 999,
  border: "1px solid #FFFFFF",
  backgroundColor: designColors.surface,
  color: designColors.forest,
  boxShadow: "0 10px 28px -10px rgba(16,41,26,.35)",
  transition: `border-color .15s, opacity .25s, transform .35s ${emphasizedEasing}`,
  "&:hover": { borderColor: designColors.green, transform: "scale(1.08)" },
  "&.Mui-disabled": { opacity: 0, pointerEvents: "none" },
} as const;

function formatTwoDigits(value: number): string {
  return String(value).padStart(2, "0");
}

export function CarrosselDeCuriosidades() {
  const dispatch = useAppDispatch();
  const productsById = useAppSelector(selectProductsById);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isAtStart, setIsAtStart] = useState(true);
  const [isAtEnd, setIsAtEnd] = useState(false);
  const [isAutoplayPaused, setIsAutoplayPaused] = useState(false);

  const getSlideStepInPixels = useCallback(() => {
    const firstSlide = trackRef.current?.querySelector<HTMLElement>("[data-curiosity-slide]");
    return firstSlide ? firstSlide.offsetWidth + gapBetweenSlidesInPixels : 0;
  }, []);

  const scrollToSlide = useCallback(
    (slideIndex: number) => {
      const track = trackRef.current;
      if (!track) return;
      const boundedIndex = (slideIndex + foodCuriosities.length) % foodCuriosities.length;
      track.scrollTo({ left: boundedIndex * getSlideStepInPixels(), behavior: "smooth" });
    },
    [getSlideStepInPixels],
  );

  const updateIndicatorsFromScroll = () => {
    const track = trackRef.current;
    const slideStep = getSlideStepInPixels();
    if (!track || !slideStep) return;
    const reachedEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
    setIsAtStart(track.scrollLeft <= 4);
    setIsAtEnd(reachedEnd);
    setCurrentSlideIndex(reachedEnd ? foodCuriosities.length - 1 : Math.round(track.scrollLeft / slideStep));
  };

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || isAutoplayPaused) return;
    const autoplayTimer = window.setInterval(() => scrollToSlide(currentSlideIndex + 1), autoplayIntervalInMilliseconds);
    return () => window.clearInterval(autoplayTimer);
  }, [currentSlideIndex, isAutoplayPaused, scrollToSlide]);

  return (
    <Box component="section" aria-labelledby="titulo-curiosidades" sx={{ ...pageContainerStyle, pt: { xs: 4, sm: 5, xl: 7 }, pb: 1 }}>
      <RevelarAoRolar sx={{ mb: 2.5 }}>
        <Box component="h2" id="titulo-curiosidades" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: { xs: 36, md: "clamp(36px, 2.6vw, 52px)" }, fontWeight: 300, letterSpacing: "-0.025em" }}>
          Você sabia?
        </Box>
        <Box component="p" sx={{ m: "6px 0 0", color: designColors.textMuted, fontSize: 15 }}>
          Curiosidades sobre o que vai no seu prato.
        </Box>
      </RevelarAoRolar>

      <RevelarAoRolar
        delayInMilliseconds={100}
        direction="scale"
        sx={{ position: "relative" }}
        onPointerEnter={() => setIsAutoplayPaused(true)}
        onPointerLeave={() => setIsAutoplayPaused(false)}
        onFocusCapture={() => setIsAutoplayPaused(true)}
        onBlurCapture={() => setIsAutoplayPaused(false)}
      >
        <ButtonBase
          onClick={() => scrollToSlide(currentSlideIndex - 1)}
          disabled={isAtStart}
          aria-label="Curiosidade anterior"
          sx={{ ...carouselArrowButtonStyle, left: { xs: -12, md: -24 } }}
        >
          <IconeSetaParaEsquerda size={22} />
        </ButtonBase>
        <Box
          ref={trackRef}
          onScroll={updateIndicatorsFromScroll}
          role="region"
          aria-roledescription="carrossel"
          aria-label="Curiosidades sobre alimentos"
          tabIndex={0}
          sx={{
            display: "flex",
            gap: `${gapBetweenSlidesInPixels}px`,
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            p: "4px 2px 8px",
            scrollbarWidth: "none",
            borderRadius: "28px",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          {foodCuriosities.map((curiosity, slideIndex) => {
            const product = productsById.get(curiosity.productId);
            const productName = product?.name ?? curiosity.fallbackProductName;
            const productImageUrl = product ? product.imageUrl : curiosity.fallbackImageUrl;
            const hue = product ? getProductHue(product) : 120;
            const isCurrentSlide = slideIndex === currentSlideIndex;
            return (
              <Box
                key={curiosity.productId}
                component="article"
                data-curiosity-slide
                aria-roledescription="slide"
                aria-label={`${slideIndex + 1} de ${foodCuriosities.length}`}
                sx={{
                  flex: "0 0 100%",
                  scrollSnapAlign: "start",
                  borderRadius: "32px",
                  overflow: "hidden",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(min(380px, 100%), 1fr))",
                  minHeight: { xs: 420, md: "clamp(420px, 30vw, 620px)" },
                  backgroundColor: `oklch(0.95 0.06 ${hue})`,
                  "&:hover .curiosity-image": { transform: "scale(1.1)" },
                  "&:hover .curiosity-symbol": { transform: "translateY(-6px) rotate(-3deg)" },
                }}
              >
                <Box
                  sx={{
                    position: "relative",
                    zIndex: 1,
                    p: { xs: "36px 32px", md: "48px 100px 48px 96px", xl: "64px 140px 64px 120px" },
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    gap: 2.25,
                    "& > *": {
                      opacity: isCurrentSlide ? 1 : 0.4,
                      transform: isCurrentSlide ? "none" : "translateY(10px)",
                      transition: `opacity .7s ${emphasizedEasing}, transform .8s ${emphasizedEasing}`,
                    },
                    "& > *:nth-of-type(2)": { transitionDelay: ".08s" },
                    "& > *:nth-of-type(3)": { transitionDelay: ".16s" },
                  }}
                >
                  <Box component="h3" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: { xs: 32, md: "clamp(42px, 3.2vw, 64px)" }, fontWeight: 300, lineHeight: 1.1, letterSpacing: "-0.03em", textWrap: "balance" }}>
                    {curiosity.title}
                  </Box>
                  <Box component="p" sx={{ m: 0, fontSize: { xs: 18, md: "clamp(18px, 1.25vw, 22px)" }, lineHeight: 1.6, color: designColors.inkSoft, maxWidth: "44ch" }}>
                    {curiosity.text}
                  </Box>
                  <ButtonBase
                    onClick={() => dispatch(showProductDetails(curiosity.productId))}
                    disabled={!product}
                    aria-haspopup="dialog"
                    sx={{
                      mt: 1,
                      alignSelf: "flex-start",
                      minHeight: 44,
                      p: "0 16px 0 18px",
                      borderRadius: 999,
                      backgroundColor: "rgba(255,255,255,.85)",
                      color: designColors.forest,
                      fontSize: 14,
                      fontWeight: 500,
                      gap: 0.75,
                      transition: "background-color .15s",
                      "& svg": { transition: `transform .35s ${emphasizedEasing}` },
                      "&:hover": { backgroundColor: "#FFFFFF" },
                      "&:hover svg": { transform: "translateX(4px)" },
                    }}
                  >
                    Ver {productName}
                    <IconeSetaParaDireita size={16} />
                  </ButtonBase>
                </Box>
                <Box aria-hidden="true" sx={{ position: "relative", ml: { xs: 0, md: "-112px" }, minHeight: 300 }}>
                  <Box
                    sx={{
                      display: { xs: "none", md: "block" },
                      position: "absolute",
                      inset: 0,
                      clipPath: "polygon(14% 0,18.5% 0,6.5% 100%,2% 100%)",
                      opacity: 0.5,
                      backgroundColor: `oklch(0.72 0.13 ${hue})`,
                    }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      inset: 0,
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      pl: { xs: 0, md: "16%" },
                      clipPath: { xs: "polygon(0 12%,100% 0,100% 100%,0 100%)", md: "polygon(22% 0,100% 0,100% 100%,10% 100%)" },
                    }}
                  >
                    <Box
                      component="img"
                      className="curiosity-image"
                      src="/hero-folhas-desfocadas.jpg"
                      alt=""
                      sx={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        transform: "scale(1.04)",
                        transition: `transform 1.2s ${emphasizedEasing}`,
                      }}
                    />
                    <Box component="span" sx={{ position: "absolute", inset: 0, mixBlendMode: "multiply", opacity: 0.6, backgroundColor: `oklch(0.72 0.13 ${hue})` }} />
                    {productImageUrl ? (
                      <Box
                        component="img"
                        className="curiosity-symbol"
                        src={productImageUrl}
                        alt=""
                        loading="lazy"
                        sx={{
                          position: "relative",
                          width: { xs: 200, md: "clamp(240px, 19vw, 380px)" },
                          aspectRatio: "1",
                          objectFit: "contain",
                          filter: "drop-shadow(0 24px 30px rgba(6,40,20,.35))",
                          transition: `transform .9s ${emphasizedEasing}`,
                        }}
                      />
                    ) : (
                    <Box
                      component="span"
                      className="curiosity-symbol"
                      sx={{
                        position: "relative",
                        fontFamily: displayFontFamily,
                        fontSize: { xs: 140, md: "clamp(200px, 15vw, 300px)" },
                        fontWeight: 300,
                        lineHeight: 0.9,
                        letterSpacing: "-0.05em",
                        color: "#FFFFFF",
                        textShadow: "0 10px 40px rgba(6,40,20,.25)",
                        transition: `transform .9s ${emphasizedEasing}`,
                      }}
                    >
                      {getProductSymbol(productName)}
                    </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
        <ButtonBase
          onClick={() => scrollToSlide(currentSlideIndex + 1)}
          disabled={isAtEnd}
          aria-label="Próxima curiosidade"
          sx={{ ...carouselArrowButtonStyle, right: { xs: -12, md: -24 } }}
        >
          <IconeSetaParaDireita size={22} />
        </ButtonBase>
      </RevelarAoRolar>

      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 1.5, mt: 1.75 }}>
        <Box sx={{ display: "flex", gap: "2px" }}>
          {foodCuriosities.map((curiosity, slideIndex) => (
            <ButtonBase
              key={curiosity.productId}
              aria-label={`Ir para a curiosidade ${slideIndex + 1}`}
              aria-current={slideIndex === currentSlideIndex}
              onClick={() => scrollToSlide(slideIndex)}
              sx={{
                width: 28,
                height: 28,
                "& span": {
                  width: 8,
                  height: 8,
                  borderRadius: "4px",
                  backgroundColor: designColors.borderStrong,
                  transition: `width .35s ${emphasizedEasing}, background-color .3s`,
                },
                "&:hover span": { backgroundColor: designColors.mintAccent },
                "&[aria-current='true'] span": { width: 24, backgroundColor: designColors.green },
              }}
            >
              <span />
            </ButtonBase>
          ))}
        </Box>
        <Box component="span" aria-live="polite" sx={{ fontSize: 13, color: designColors.textMuted, ...tabularNumbers }}>
          {formatTwoDigits(currentSlideIndex + 1)} / {formatTwoDigits(foodCuriosities.length)}
        </Box>
      </Box>
    </Box>
  );
}
