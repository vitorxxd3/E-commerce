"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { Order } from "@/types/modelosDaLoja";
import { formatDecimalPriceAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { formatOrderDate, formatOrderNumber } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, springEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { drawCheckmarkKeyframes, fadeSlideUpKeyframes, popScaleInKeyframes, pulseRingKeyframes } from "@/theme/animacoes";

interface ConfirmacaoDaCompraProps {
  confirmedOrder: Order;
  onContinueShopping: () => void;
  onViewOrders: () => void;
}

export function ConfirmacaoDaCompra({ confirmedOrder, onContinueShopping, onViewOrders }: ConfirmacaoDaCompraProps) {
  return (
    <Box
      role="status"
      sx={{
        p: "28px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 2.5,
        "& > :not(.confirmation-checkmark)": { animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing} both` },
        "& > *:nth-of-type(2)": { animationDelay: ".1s" },
        "& > *:nth-of-type(3)": { animationDelay: ".16s" },
        "& > *:nth-of-type(4)": { animationDelay: ".22s" },
        "& > *:nth-of-type(n+5)": { animationDelay: ".28s" },
      }}
    >
      <Box
        component="span"
        className="confirmation-checkmark"
        sx={{
          width: 56,
          height: 56,
          borderRadius: "28px",
          backgroundColor: designColors.mintStrong,
          color: designColors.greenDeep,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          animation: `${popScaleInKeyframes} .55s ${springEasing}, ${pulseRingKeyframes} 1.4s ease-out .4s 2`,
          "& path": { strokeDasharray: 30, strokeDashoffset: 30, animation: `${drawCheckmarkKeyframes} .55s .25s cubic-bezier(.65,0,.35,1) forwards` },
        }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m5 12.5 4.5 4.5L19 7.5" />
        </svg>
      </Box>
      <div>
        <Box component="h2" id="titulo-do-carrinho" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 28, fontWeight: 400 }}>
          Compra confirmada
        </Box>
        <Box component="p" sx={{ m: "6px 0 0", color: designColors.textMuted, fontSize: 14, ...tabularNumbers }}>
          Pedido #{formatOrderNumber(confirmedOrder.id)} · {formatOrderDate(confirmedOrder.createdAt)}
        </Box>
      </div>
      <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1.25 }}>
        {confirmedOrder.items.map((orderItem) => (
          <Box component="li" key={orderItem.productId} sx={{ display: "flex", justifyContent: "space-between", gap: 1.5, fontSize: 14 }}>
            <span>
              {orderItem.quantity} × {orderItem.productName}
            </span>
            <Box component="span" sx={{ color: designColors.textMuted, ...tabularNumbers }}>
              {formatDecimalPriceAsBrazilianReal(orderItem.subtotal)}
            </Box>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", pt: 2, borderTop: `1px solid ${designColors.border}` }}>
        <Box component="span" sx={{ fontSize: 15, color: designColors.textMuted }}>
          Total pago
        </Box>
        <Box component="span" sx={{ fontFamily: displayFontFamily, fontSize: 30, fontWeight: 500, ...tabularNumbers }}>
          {formatDecimalPriceAsBrazilianReal(confirmedOrder.total)}
        </Box>
      </Box>
      <Box component="p" sx={{ m: 0, fontSize: 13, color: designColors.textSubtle }}>
        O estoque da lista já foi atualizado.
      </Box>
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
        <Button variant="contained" onClick={onContinueShopping}>
          Continuar comprando
        </Button>
        <Button variant="outlined" component={NextLink} href="/pedidos" onClick={onViewOrders}>
          Ver meus pedidos
        </Button>
      </Box>
    </Box>
  );
}
