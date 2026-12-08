"use client";

import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import type { DetailedCartLine } from "@/store/seletores";
import type { StockShortage } from "@/types/modelosDaLoja";
import { useControlesDoCarrinhoDoProduto } from "@/store/useControlesDoCarrinhoDoProduto";
import { formatCentsAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { designColors, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { slideInFromRightKeyframes } from "@/theme/animacoes";
import { IconeDeLixeira } from "@/components/icons/IconesDeTraco";
import { SeletorDeQuantidade } from "@/components/catalog/SeletorDeQuantidade";

interface ItemDoCarrinhoProps {
  cartLine: DetailedCartLine;
  stockShortage?: StockShortage;
}

export function ItemDoCarrinho({ cartLine, stockShortage }: ItemDoCarrinhoProps) {
  const { product, quantity, unitPriceInCents, subtotalInCents } = cartLine;
  const cartControls = useControlesDoCarrinhoDoProduto(product);

  return (
    <Box
      component="li"
      sx={{
        py: 1.75,
        borderTop: `1px solid ${designColors.borderSoft}`,
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr) auto",
        gap: "10px 12px",
        alignItems: "center",
        animation: `${slideInFromRightKeyframes} .45s ${emphasizedEasing}`,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box component="p" sx={{ m: 0, fontSize: 15, fontWeight: 500 }}>
          {product.name}
        </Box>
        <Box component="p" sx={{ m: "3px 0 0", color: designColors.textSubtle, fontSize: 13, ...tabularNumbers }}>
          {formatCentsAsBrazilianReal(unitPriceInCents)} cada · {product.unit}
        </Box>
        {stockShortage && (
          <Box component="p" sx={{ m: "4px 0 0", color: designColors.danger, fontSize: 13, fontWeight: 500 }}>
            {stockShortage.available === 0 ? "Esgotou agora" : `Disponível agora: ${stockShortage.available}`}
          </Box>
        )}
      </Box>
      <IconButton
        onClick={cartControls.removeFromCart}
        aria-label={`Remover ${product.name} do carrinho`}
        sx={{
          color: designColors.textSubtle,
          "&:hover": { backgroundColor: designColors.dangerBackground, color: designColors.danger },
          "&:hover svg": { transform: "rotate(-12deg) scale(1.1)" },
          "& svg": { transition: `transform .3s ${emphasizedEasing}` },
        }}
      >
        <IconeDeLixeira />
      </IconButton>
      <SeletorDeQuantidade
        productName={product.name}
        quantity={quantity}
        canIncrease={cartControls.canIncrease}
        onDecrease={cartControls.decreaseQuantity}
        onIncrease={cartControls.increaseQuantity}
        hasError={Boolean(stockShortage)}
      />
      <Box
        component="span"
        key={subtotalInCents}
        sx={{
          fontSize: 15,
          fontWeight: 500,
          textAlign: "right",
          ...tabularNumbers,
          animation: `${slideInFromRightKeyframes} .35s ${emphasizedEasing}`,
        }}
      >
        {formatCentsAsBrazilianReal(subtotalInCents)}
      </Box>
    </Box>
  );
}
