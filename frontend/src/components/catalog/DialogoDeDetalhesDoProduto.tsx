"use client";

import Box from "@mui/material/Box";
import Dialog from "@mui/material/Dialog";
import IconButton from "@mui/material/IconButton";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { selectProductsById } from "@/store/seletores";
import { hideProductDetails } from "@/store/interfaceDaLojaSlice";
import { useControlesDoCarrinhoDoProduto } from "@/store/useControlesDoCarrinhoDoProduto";
import type { Product } from "@/types/modelosDaLoja";
import { buildProductFacts } from "@/utils/aparenciaDoProduto";
import { convertDecimalPriceToCents, formatCentsAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { dialogPopInKeyframes, fadeSlideUpKeyframes } from "@/theme/animacoes";
import { IconeDeFechar } from "@/components/icons/IconesDeTraco";
import { BlocoDeSimboloDoProduto } from "./BlocoDeSimboloDoProduto";
import { IndicadorDeNivelDeEstoque } from "./IndicadorDeNivelDeEstoque";
import { AcoesDeCompraDoCartao } from "./AcoesDeCompraDoCartao";

function ConteudoDoDialogoDeProduto({ product, onClose }: { product: Product; onClose: () => void }) {
  const cartControls = useControlesDoCarrinhoDoProduto(product);
  const priceInCents = convertDecimalPriceToCents(product.price);
  const productFacts = buildProductFacts(product, formatCentsAsBrazilianReal, priceInCents);

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))",
        "& > *": { animation: `${fadeSlideUpKeyframes} .55s ${emphasizedEasing} both` },
        "& > *:nth-of-type(2)": { animationDelay: ".08s" },
      }}
    >
      <BlocoDeSimboloDoProduto
        product={product}
        symbolFontSize={120}
        sx={{
          minHeight: 300,
          m: 1.5,
          borderRadius: "20px",
          "& .product-tile-symbol": { animation: `${dialogPopInKeyframes} .7s ${emphasizedEasing} .1s both` },
          "&:hover .product-tile-symbol": { transform: "scale(1.06) rotate(-3deg)" },
        }}
      />
      <Box sx={{ p: { xs: "8px 24px 28px", sm: "28px 28px 28px 16px" }, display: "flex", flexDirection: "column", gap: 2.25 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 1.5 }}>
          <div>
            <Box
              component="h2"
              id="titulo-detalhes-do-produto"
              sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 30, fontWeight: 400, lineHeight: 1.15, letterSpacing: "-0.02em" }}
            >
              {product.name}
            </Box>
            <Box component="p" sx={{ m: "4px 0 0", color: designColors.textSubtle, fontSize: 14 }}>
              {product.unit}
            </Box>
          </div>
          <IconButton
            autoFocus
            onClick={onClose}
            aria-label="Fechar detalhes do produto"
            sx={{ color: designColors.textMuted, "&:hover": { backgroundColor: designColors.mint, color: designColors.ink, transform: "rotate(90deg)" } }}
          >
            <IconeDeFechar size={20} />
          </IconButton>
        </Box>
        <Box component="p" sx={{ m: 0, fontSize: 15, lineHeight: 1.6, color: designColors.inkSoft, maxWidth: "52ch" }}>
          {product.description}
        </Box>
        <Box
          component="dl"
          sx={{
            m: 0,
            display: "grid",
            gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
            gap: "14px 20px",
            py: 2,
            borderTop: `1px solid ${designColors.borderSoft}`,
            borderBottom: `1px solid ${designColors.borderSoft}`,
          }}
        >
          {productFacts.map((fact) => (
            <div key={fact.label}>
              <Box component="dt" sx={{ fontSize: 12, color: designColors.textSubtle, mb: "3px" }}>
                {fact.label}
              </Box>
              <Box component="dd" sx={{ m: 0, fontSize: 15, ...tabularNumbers }}>
                {fact.value}
              </Box>
            </div>
          ))}
        </Box>
        <IndicadorDeNivelDeEstoque stock={product.stock} />
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, flexWrap: "wrap", mt: "auto" }}>
          <Box component="span" sx={{ fontFamily: displayFontFamily, fontSize: 32, fontWeight: 500, ...tabularNumbers }}>
            {formatCentsAsBrazilianReal(priceInCents)}
          </Box>
          <AcoesDeCompraDoCartao
            product={product}
            cartControls={cartControls}
            addButtonLabel="Adicionar ao carrinho"
            stepperNotePlacement="start"
            fullWidth={false}
          />
        </Box>
      </Box>
    </Box>
  );
}

export function DialogoDeDetalhesDoProduto() {
  const dispatch = useAppDispatch();
  const productIdShownInDetails = useAppSelector((state) => state.shopInterface.productIdShownInDetails);
  const productsById = useAppSelector(selectProductsById);
  const productInDetails = productIdShownInDetails === null ? undefined : productsById.get(productIdShownInDetails);
  const closeDialog = () => dispatch(hideProductDetails());

  return (
    <Dialog
      open={Boolean(productInDetails)}
      onClose={closeDialog}
      maxWidth={false}
      aria-labelledby="titulo-detalhes-do-produto"
      slotProps={{
        backdrop: { sx: { backgroundColor: "rgba(16,41,26,.42)", backdropFilter: "blur(3px)" } },
        paper: {
          sx: {
            width: "min(860px, calc(100% - 32px))",
            m: 2,
            borderRadius: "28px",
            boxShadow: "0 30px 80px -30px rgba(16,41,26,.55)",
            animation: `${dialogPopInKeyframes} .45s ${emphasizedEasing}`,
          },
        },
      }}
    >
      {productInDetails && <ConteudoDoDialogoDeProduto product={productInDetails} onClose={closeDialog} />}
    </Dialog>
  );
}
