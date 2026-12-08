"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { fitCartToAvailableStock } from "@/store/carrinhoSlice";
import type { SerializedStoreApiError } from "@/types/modelosDaLoja";
import { designColors, emphasizedEasing } from "@/theme/tokensDeDesign";
import { shakeKeyframes, softFadeInKeyframes } from "@/theme/animacoes";

function describeAvailableQuantity(available: number): string {
  if (available === 0) return "mas o produto esgotou";
  if (available === 1) return "resta 1";
  return `restam ${available}`;
}

export function AlertaDeFaltaDeEstoque({ checkoutError }: { checkoutError: SerializedStoreApiError }) {
  const dispatch = useAppDispatch();
  const products = useAppSelector((state) => state.products.items);
  const hasStockShortages = checkoutError.shortages.length > 0;

  return (
    <Box
      role="alert"
      sx={{
        m: "0 24px 16px",
        p: "14px 16px",
        border: `1px solid ${designColors.dangerBorder}`,
        backgroundColor: designColors.dangerBackground,
        borderRadius: "16px",
        color: designColors.dangerText,
        fontSize: 14,
        lineHeight: 1.5,
        display: "flex",
        flexDirection: "column",
        gap: 1.25,
        animation: `${softFadeInKeyframes} .4s ${emphasizedEasing}, ${shakeKeyframes} .5s cubic-bezier(.36,.07,.19,.97) .1s`,
      }}
    >
      <Box component="p" sx={{ m: 0, fontWeight: 500, color: designColors.danger }}>
        {hasStockShortages ? "Estoque insuficiente — a compra não foi feita" : "A compra não foi feita"}
      </Box>
      {hasStockShortages ? (
        <Box component="ul" sx={{ m: 0, pl: 2.25 }}>
          {checkoutError.shortages.map((shortage) => (
            <li key={shortage.productId}>
              <Box component="strong" sx={{ fontWeight: 500 }}>
                {shortage.productName}
              </Box>
              : você pediu {shortage.requested}, {describeAvailableQuantity(shortage.available)}.
            </li>
          ))}
        </Box>
      ) : (
        <Box component="p" sx={{ m: 0 }}>
          {checkoutError.message}
        </Box>
      )}
      <Box component="p" sx={{ m: 0, fontSize: 13 }}>
        Nada foi cobrado e nenhum estoque mudou. {hasStockShortages ? "Ajuste e tente de novo." : "Tente de novo em instantes."}
      </Box>
      {hasStockShortages && (
        <Button
          variant="outlined"
          onClick={() => dispatch(fitCartToAvailableStock(products))}
          sx={{ alignSelf: "flex-start", borderColor: designColors.dangerBorder }}
        >
          Ajustar quantidades
        </Button>
      )}
    </Box>
  );
}
