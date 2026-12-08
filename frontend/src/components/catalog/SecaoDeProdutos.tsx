"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { selectVisibleProductPage } from "@/store/seletores";
import { clearSearchAndCategory, goToProductPage } from "@/store/interfaceDaLojaSlice";
import { fetchProducts } from "@/store/produtosSlice";
import { pluralize } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, pageContainerStyle } from "@/theme/tokensDeDesign";
import { softFadeInKeyframes } from "@/theme/animacoes";
import { IconeDeAtualizar } from "@/components/icons/IconesDeTraco";
import { RevelarAoRolar } from "@/components/motion/RevelarAoRolar";
import { CartaoDeProduto } from "./CartaoDeProduto";
import { EsqueletoDeCarregamentoDoCartao } from "./EsqueletoDeCarregamentoDoCartao";
import { FiltroDeCategorias } from "./FiltroDeCategorias";
import { PaginacaoDeProdutos } from "./PaginacaoDeProdutos";

const cartDrawerWidthInPixels = 440;
const loadingSkeletonCount = 8;

function MensagemDeBuscaSemResultados() {
  const dispatch = useAppDispatch();
  return (
    <Box
      sx={{
        p: "40px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 1.5,
        backgroundColor: designColors.surface,
        border: `1px solid ${designColors.border}`,
        borderRadius: "24px",
        animation: `${softFadeInKeyframes} .4s ${emphasizedEasing}`,
      }}
    >
      <Box component="p" sx={{ m: 0, fontSize: 17, fontWeight: 500 }}>
        Nenhum produto encontrado.
      </Box>
      <Box component="p" sx={{ m: 0, color: designColors.textMuted, fontSize: 14 }}>
        Confira a grafia, tente outra palavra do nome ou limpe os filtros.
      </Box>
      <Button variant="outlined" onClick={() => dispatch(clearSearchAndCategory())}>
        Limpar busca e filtros
      </Button>
    </Box>
  );
}

function MensagemDeFalhaAoCarregarProdutos({ message }: { message: string }) {
  const dispatch = useAppDispatch();
  return (
    <Box
      role="alert"
      sx={{
        p: "32px 28px",
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 1.5,
        border: `1px solid ${designColors.dangerBorder}`,
        backgroundColor: designColors.dangerBackground,
        color: designColors.dangerText,
        borderRadius: "24px",
      }}
    >
      <Box component="p" sx={{ m: 0, fontSize: 17, fontWeight: 500, color: designColors.danger }}>
        Não deu para carregar os produtos.
      </Box>
      <Box component="p" sx={{ m: 0, fontSize: 14 }}>
        {message}
      </Box>
      <Button
        variant="outlined"
        startIcon={<IconeDeAtualizar />}
        onClick={() => void dispatch(fetchProducts())}
        sx={{ borderColor: designColors.dangerBorder, "&:hover .MuiButton-startIcon": { transform: "rotate(-180deg)" } }}
      >
        Tentar de novo
      </Button>
    </Box>
  );
}

export function SecaoDeProdutos() {
  const dispatch = useAppDispatch();
  const productPage = useAppSelector(selectVisibleProductPage);
  const { status, error, hasLoadedOnce } = useAppSelector((state) => state.products);
  const searchQuery = useAppSelector((state) => state.shopInterface.searchQuery.trim());
  const isCartDrawerOpen = useAppSelector((state) => state.shopInterface.isCartDrawerOpen);
  const isWideScreen = useMediaQuery("(min-width:1000px)");

  const isFirstLoad = !hasLoadedOnce && status !== "failed";
  const resultLabel = searchQuery
    ? `${pluralize(productPage.totalProductCount, "resultado", "resultados")} para “${searchQuery}”`
    : pluralize(productPage.totalProductCount, "produto", "produtos");

  const changeProductPage = (page: number) => {
    dispatch(goToProductPage(page));
    document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <Box
      sx={{
        ...pageContainerStyle,
        maxWidth: isCartDrawerOpen && isWideScreen ? "none" : pageContainerStyle.maxWidth,
        mr: isCartDrawerOpen && isWideScreen ? `${cartDrawerWidthInPixels}px` : "auto",
        py: { xs: 2, sm: 4, xl: 6 },
        transition: `margin .45s ${emphasizedEasing}, max-width .45s ${emphasizedEasing}`,
      }}
    >
      <Box
        component="section"
        id="produtos"
        aria-labelledby="titulo-produtos"
        sx={{ scrollMarginTop: 96, display: "flex", flexDirection: "column", gap: 2.5 }}
      >
        <RevelarAoRolar sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }}>
          <Box
            component="h2"
            id="titulo-produtos"
            sx={{ m: 0, fontFamily: displayFontFamily, fontSize: { xs: 36, md: "clamp(36px, 2.6vw, 52px)" }, fontWeight: 400, letterSpacing: "-0.025em" }}
          >
            Produtos
          </Box>
          <Box component="p" aria-live="polite" sx={{ m: 0, color: designColors.textMuted, fontSize: 14 }}>
            {isFirstLoad ? "Carregando produtos…" : resultLabel}
          </Box>
        </RevelarAoRolar>

        <RevelarAoRolar delayInMilliseconds={80}>
          <FiltroDeCategorias />
        </RevelarAoRolar>

        {status === "failed" && !hasLoadedOnce && <MensagemDeFalhaAoCarregarProdutos message={error?.message ?? ""} />}
        {hasLoadedOnce && productPage.totalProductCount === 0 && <MensagemDeBuscaSemResultados />}

        <Box
          key={productPage.currentPage}
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "repeat(auto-fill, minmax(min(236px, 100%), 1fr))", xl: "repeat(auto-fill, minmax(260px, 1fr))" },
            gap: { xs: 2, xl: 3 },
          }}
        >
          {isFirstLoad &&
            Array.from({ length: loadingSkeletonCount }, (_, skeletonIndex) => (
              <EsqueletoDeCarregamentoDoCartao key={skeletonIndex} />
            ))}
          {productPage.products.map((product, productIndex) => (
            <RevelarAoRolar key={product.id} delayInMilliseconds={(productIndex % 4) * 70} sx={{ height: "100%" }}>
              <CartaoDeProduto product={product} />
            </RevelarAoRolar>
          ))}
        </Box>

        {hasLoadedOnce && <PaginacaoDeProdutos productPage={productPage} onChangePage={changeProductPage} />}
      </Box>
    </Box>
  );
}
