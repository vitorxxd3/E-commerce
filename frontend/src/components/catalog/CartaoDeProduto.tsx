"use client";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import type { Product } from "@/types/modelosDaLoja";
import { useAppDispatch } from "@/store/hooksTipados";
import { showProductDetails } from "@/store/interfaceDaLojaSlice";
import { useControlesDoCarrinhoDoProduto } from "@/store/useControlesDoCarrinhoDoProduto";
import { formatDecimalPriceAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { BlocoDeSimboloDoProduto } from "./BlocoDeSimboloDoProduto";
import { IndicadorDeNivelDeEstoque } from "./IndicadorDeNivelDeEstoque";
import { AcoesDeCompraDoCartao } from "./AcoesDeCompraDoCartao";

export function CartaoDeProduto({ product }: { product: Product }) {
  const dispatch = useAppDispatch();
  const cartControls = useControlesDoCarrinhoDoProduto(product);
  const isSoldOut = product.stock === 0;

  return (
    <Box
      component="article"
      sx={{
        position: "relative",
        height: "100%",
        backgroundColor: designColors.surface,
        border: `1px solid ${cartControls.isInCart ? designColors.mintAccent : designColors.border}`,
        borderRadius: "22px",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        boxShadow: "0 1px 2px rgba(16,41,26,.04)",
        transition: `border-color .2s ease-out, box-shadow .35s ${emphasizedEasing}, transform .45s ${emphasizedEasing}`,
        "&:hover": {
          borderColor: cartControls.isInCart ? designColors.mintAccent : designColors.mintBorder,
          boxShadow: "0 22px 40px -22px rgba(16,41,26,.32)",
          transform: "translateY(-6px)",
        },
        "&:hover .product-tile-symbol": { transform: isSoldOut ? "none" : "scale(1.14) rotate(-4deg)" },
        "&:hover .product-symbol-tile::before": { transform: "translate(-10%, -5%) scale(1.3)", opacity: 0.3 },
        "&:hover .product-card-name": { color: designColors.forest },
      }}
    >
      <BlocoDeSimboloDoProduto product={product} className="product-symbol-tile" sx={{ height: { xs: 128, lg: "clamp(128px, 9vw, 176px)" }, m: "8px 8px 0" }} />
      <Box sx={{ p: "14px 16px 16px", display: "flex", flexDirection: "column", gap: 1.5, flex: 1 }}>
        <div>
          <Box
            component="h3"
            sx={{ m: 0, fontSize: 16, fontWeight: 500, lineHeight: 1.3, color: isSoldOut ? designColors.textSubtle : designColors.ink }}
          >
            <ButtonBase
              className="product-card-name"
              onClick={() => dispatch(showProductDetails(product.id))}
              aria-haspopup="dialog"
              sx={{
                font: "inherit",
                color: "inherit",
                textAlign: "left",
                justifyContent: "flex-start",
                transition: "color .2s",
                "&::after": { content: '""', position: "absolute", inset: 0, borderRadius: "22px" },
                "&:focus-visible": { outline: "none" },
                "&:focus-visible::after": { outline: `2px solid ${designColors.greenDeep}`, outlineOffset: 2 },
              }}
            >
              {product.name}
            </ButtonBase>
          </Box>
          <Box component="p" sx={{ m: "3px 0 0", color: designColors.textSubtle, fontSize: 13 }}>
            {product.unit}
          </Box>
        </div>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1, flexWrap: "wrap" }}>
          <Box component="span" sx={{ fontFamily: displayFontFamily, fontSize: 22, fontWeight: 500, ...tabularNumbers }}>
            {formatDecimalPriceAsBrazilianReal(product.price)}
          </Box>
          <IndicadorDeNivelDeEstoque stock={product.stock} />
        </Box>
        <Box sx={{ mt: "auto", position: "relative", zIndex: 1 }}>
          <AcoesDeCompraDoCartao product={product} cartControls={cartControls} />
        </Box>
      </Box>
    </Box>
  );
}
