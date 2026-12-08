"use client";

import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import Drawer from "@mui/material/Drawer";
import CircularProgress from "@mui/material/CircularProgress";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { selectCartItemCount, selectCartTotalInCents, selectDetailedCartLines } from "@/store/seletores";
import { closeCartDrawerWithoutFloatingButton, collapseCartDrawer } from "@/store/interfaceDaLojaSlice";
import { dismissCheckoutConfirmation, submitCheckout } from "@/store/finalizacaoDeCompraSlice";
import { formatCentsAsBrazilianReal } from "@/utils/dinheiroEmCentavos";
import { pluralize } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { softFadeInKeyframes } from "@/theme/animacoes";
import { IconeDuplaDivisaParaDireita } from "@/components/icons/IconesDeTraco";
import { ItemDoCarrinho } from "./ItemDoCarrinho";
import { AlertaDeFaltaDeEstoque } from "./AlertaDeFaltaDeEstoque";
import { ConfirmacaoDaCompra } from "./ConfirmacaoDaCompra";

const cartDrawerWidthInPixels = 440;

function MensagemDeCarrinhoVazio() {
  return (
    <Box sx={{ p: "4px 24px 30px", display: "flex", flexDirection: "column", gap: 1, animation: `${softFadeInKeyframes} .4s ${emphasizedEasing}` }}>
      <Box component="p" sx={{ m: 0, fontSize: 16, fontWeight: 500 }}>
        Seu carrinho está vazio
      </Box>
      <Box component="p" sx={{ m: 0, color: designColors.textMuted, fontSize: 14, lineHeight: 1.55 }}>
        Toque em “Adicionar” em qualquer produto. Você ajusta a quantidade aqui ou no próprio card.
      </Box>
    </Box>
  );
}

function ConteudoDoCarrinhoEmAndamento() {
  const dispatch = useAppDispatch();
  const detailedCartLines = useAppSelector(selectDetailedCartLines);
  const cartItemCount = useAppSelector(selectCartItemCount);
  const cartTotalInCents = useAppSelector(selectCartTotalInCents);
  const { status: checkoutStatus, error: checkoutError, stockShortages } = useAppSelector((state) => state.checkout);
  const isSubmitting = checkoutStatus === "submitting";
  const shortagesByProductId = new Map(stockShortages.map((shortage) => [shortage.productId, shortage]));
  const formattedTotal = formatCentsAsBrazilianReal(cartTotalInCents);

  return (
    <>
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1,
          backgroundColor: designColors.surface,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          p: "16px 12px 12px 24px",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5 }}>
          <Box component="h2" id="titulo-do-carrinho" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 26, fontWeight: 400 }}>
            Carrinho
          </Box>
          <Box component="span" sx={{ color: designColors.textMuted, fontSize: 14, ...tabularNumbers }}>
            {pluralize(cartItemCount, "item", "itens")}
          </Box>
        </Box>
        <ButtonBase
          onClick={() => dispatch(collapseCartDrawer())}
          aria-label="Recolher carrinho"
          title="Recolher o carrinho para um botão no canto"
          sx={{
            minHeight: 44,
            p: "0 12px 0 16px",
            borderRadius: 999,
            border: `1px solid ${designColors.borderStrong}`,
            backgroundColor: designColors.surface,
            color: designColors.inkSoft,
            fontSize: 14,
            gap: 0.75,
            transition: "border-color .15s, background-color .15s",
            "& svg": { transition: `transform .35s ${emphasizedEasing}` },
            "&:hover": { borderColor: designColors.green, backgroundColor: designColors.pageBackground, color: designColors.ink },
            "&:hover svg": { transform: "translateX(4px)" },
          }}
        >
          Recolher <IconeDuplaDivisaParaDireita />
        </ButtonBase>
      </Box>

      {checkoutStatus === "failed" && checkoutError && <AlertaDeFaltaDeEstoque checkoutError={checkoutError} />}
      {detailedCartLines.length === 0 && checkoutStatus !== "failed" && <MensagemDeCarrinhoVazio />}

      {detailedCartLines.length > 0 && (
        <>
          <Box component="ul" sx={{ listStyle: "none", m: 0, p: "0 24px", flex: 1 }}>
            {detailedCartLines.map((cartLine) => (
              <ItemDoCarrinho
                key={cartLine.product.id}
                cartLine={cartLine}
                stockShortage={shortagesByProductId.get(cartLine.product.id)}
              />
            ))}
          </Box>
          <Box
            sx={{
              position: "sticky",
              bottom: 0,
              p: "18px 24px 24px",
              borderTop: `1px solid ${designColors.border}`,
              display: "flex",
              flexDirection: "column",
              gap: 1.75,
              backgroundColor: designColors.surfaceTinted,
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <Box component="span" sx={{ fontSize: 15, color: designColors.textMuted }}>
                Total
              </Box>
              <Box
                component="span"
                key={cartTotalInCents}
                sx={{ fontFamily: displayFontFamily, fontSize: 32, fontWeight: 500, ...tabularNumbers, animation: `${softFadeInKeyframes} .35s ${emphasizedEasing}` }}
              >
                {formattedTotal}
              </Box>
            </Box>
            <Button
              variant="contained"
              size="large"
              onClick={() => void dispatch(submitCheckout())}
              disabled={isSubmitting}
              sx={{
                position: "relative",
                overflow: "hidden",
                "&::after": {
                  content: '""',
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(110deg, transparent 30%, rgba(255,255,255,.45) 50%, transparent 70%)",
                  transform: "translateX(-120%)",
                  transition: `transform .8s ${emphasizedEasing}`,
                },
                "&:hover::after": { transform: "translateX(120%)" },
              }}
            >
              {isSubmitting ? (
                <>
                  <CircularProgress size={18} thickness={5} sx={{ color: designColors.onGreen }} />
                  Finalizando…
                </>
              ) : (
                `Finalizar compra · ${formattedTotal}`
              )}
            </Button>
            <Box component="p" sx={{ m: 0, fontSize: 12, color: designColors.textSubtle, textAlign: "center" }}>
              Preços e total são confirmados pelo servidor ao finalizar.
            </Box>
          </Box>
        </>
      )}
    </>
  );
}

export function GavetaDoCarrinho() {
  const dispatch = useAppDispatch();
  const isCartDrawerOpen = useAppSelector((state) => state.shopInterface.isCartDrawerOpen);
  const { status: checkoutStatus, confirmedOrder } = useAppSelector((state) => state.checkout);
  const isWideScreen = useMediaQuery("(min-width:1000px)");
  const isShowingConfirmation = checkoutStatus === "succeeded" && confirmedOrder !== null;

  const closeConfirmationAndDrawer = () => {
    dispatch(dismissCheckoutConfirmation());
    dispatch(closeCartDrawerWithoutFloatingButton());
  };
  const collapseDrawer = () => {
    if (isShowingConfirmation) closeConfirmationAndDrawer();
    else dispatch(collapseCartDrawer());
  };

  return (
    <Drawer
      id="carrinho"
      anchor="right"
      variant={isWideScreen ? "persistent" : "temporary"}
      open={isCartDrawerOpen}
      onClose={collapseDrawer}
      transitionDuration={{ enter: 450, exit: 350 }}
      slotProps={{
        paper: {
          component: "aside",
          "aria-labelledby": "titulo-do-carrinho",
          sx: {
            width: { xs: "100%", sm: cartDrawerWidthInPixels },
            borderLeft: `1px solid ${designColors.border}`,
            borderBottomLeftRadius: { sm: "24px" },
            boxShadow: "-24px 0 60px -30px rgba(16,41,26,.35)",
            overscrollBehavior: "contain",
            scrollbarWidth: "thin",
            scrollbarColor: `${designColors.borderStrong} transparent`,
            display: "flex",
            flexDirection: "column",
          },
        },
        backdrop: { sx: { backgroundColor: "rgba(16,41,26,.35)" } },
        transition: { easing: { enter: emphasizedEasing, exit: emphasizedEasing } },
      }}
    >
      {isShowingConfirmation ? (
        <ConfirmacaoDaCompra
          confirmedOrder={confirmedOrder}
          onContinueShopping={closeConfirmationAndDrawer}
          onViewOrders={closeConfirmationAndDrawer}
        />
      ) : (
        <ConteudoDoCarrinhoEmAndamento />
      )}
    </Drawer>
  );
}
