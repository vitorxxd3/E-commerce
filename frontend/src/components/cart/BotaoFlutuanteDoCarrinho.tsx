"use client";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { openCartDrawer } from "@/store/interfaceDaLojaSlice";
import { selectCartItemCount, selectCartTotalInCents } from "@/store/seletores";
import { formatCentsAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { pluralize } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { badgeBumpKeyframes, slideInFromRightKeyframes } from "@/theme/animacoes";
import { IconeDeCarrinho, IconeDuplaDivisaParaEsquerda } from "@/components/icons/IconesDeTraco";

export function BotaoFlutuanteDoCarrinho() {
  const dispatch = useAppDispatch();
  const cartItemCount = useAppSelector(selectCartItemCount);
  const cartTotalInCents = useAppSelector(selectCartTotalInCents);
  const { isCartDrawerOpen, isCartCollapsedToFloatingButton, floatingCartBumpCount } = useAppSelector(
    (state) => state.shopInterface,
  );

  if (isCartDrawerOpen || !isCartCollapsedToFloatingButton || cartItemCount === 0) return null;

  const cartCountLabel = pluralize(cartItemCount, "item", "itens");
  const formattedTotal = formatCentsAsBrazilianReal(cartTotalInCents);

  return (
    <ButtonBase
      onClick={() => dispatch(openCartDrawer())}
      aria-controls="carrinho"
      aria-expanded={false}
      aria-label={`Abrir carrinho: ${cartCountLabel}, total ${formattedTotal}`}
      sx={{
        position: "fixed",
        right: { xs: 16, sm: 24 },
        bottom: { xs: 16, sm: 28 },
        zIndex: 1200,
        display: "flex",
        alignItems: "center",
        gap: 1.75,
        p: "8px 8px 8px 10px",
        borderRadius: 999,
        backgroundColor: designColors.surface,
        border: `1px solid ${designColors.borderStrong}`,
        boxShadow: "0 16px 40px -16px rgba(16,41,26,.35)",
        color: designColors.ink,
        textAlign: "left",
        animation: `${slideInFromRightKeyframes} .45s ${emphasizedEasing}`,
        transition: `border-color .15s, box-shadow .2s, transform .35s ${emphasizedEasing}`,
        "&:hover": { borderColor: designColors.green, boxShadow: "0 22px 46px -16px rgba(16,41,26,.45)", transform: "translateY(-3px)" },
        "&:hover .floating-cart-open-label svg": { transform: "translateX(-3px)" },
      }}
    >
      <Box
        component="span"
        key={floatingCartBumpCount}
        sx={{
          position: "relative",
          width: 44,
          height: 44,
          borderRadius: 999,
          backgroundColor: designColors.mintStrong,
          color: designColors.forest,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          animation: `${badgeBumpKeyframes} .5s ${emphasizedEasing}`,
        }}
      >
        <IconeDeCarrinho size={20} />
        <Box
          component="span"
          sx={{
            position: "absolute",
            top: -4,
            right: -6,
            minWidth: 20,
            height: 20,
            px: "6px",
            borderRadius: "10px",
            backgroundColor: designColors.green,
            color: designColors.onGreen,
            fontSize: 11,
            fontWeight: 500,
            lineHeight: "20px",
            textAlign: "center",
            ...tabularNumbers,
          }}
        >
          {cartItemCount}
        </Box>
      </Box>
      <Box component="span" sx={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        <Box component="span" sx={{ fontSize: 12, color: designColors.textMuted }}>
          {cartCountLabel}
        </Box>
        <Box component="span" sx={{ fontFamily: displayFontFamily, fontSize: 18, fontWeight: 500, ...tabularNumbers }}>
          {formattedTotal}
        </Box>
      </Box>
      <Box
        component="span"
        className="floating-cart-open-label"
        sx={{
          display: "inline-flex",
          alignItems: "center",
          gap: 0.5,
          height: 44,
          p: "0 14px 0 16px",
          borderRadius: 999,
          backgroundColor: designColors.green,
          color: designColors.onGreen,
          fontWeight: 500,
          fontSize: 14,
          "& svg": { transition: `transform .3s ${emphasizedEasing}` },
        }}
      >
        <IconeDuplaDivisaParaEsquerda size={16} />
        Abrir
      </Box>
    </ButtonBase>
  );
}
