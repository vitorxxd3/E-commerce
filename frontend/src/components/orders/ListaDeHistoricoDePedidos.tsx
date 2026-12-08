"use client";

import NextLink from "next/link";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { fetchOrderHistory } from "@/store/pedidosSlice";
import { pluralize } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, pageContainerStyle } from "@/theme/tokensDeDesign";
import { fadeSlideUpKeyframes, shimmerKeyframes } from "@/theme/animacoes";
import { IconeDeAtualizar, IconeDivisaParaDireita } from "@/components/icons/IconesDeTraco";
import { RevelarAoRolar } from "@/components/motion/RevelarAoRolar";
import { CartaoDePedido } from "./CartaoDePedido";

function EsqueletoDeCarregamentoDoPedido() {
  return (
    <Box
      aria-hidden="true"
      sx={{
        height: 220,
        borderRadius: "24px",
        border: `1px solid ${designColors.border}`,
        background: `linear-gradient(90deg, ${designColors.surface} 0%, ${designColors.surfaceTinted} 50%, ${designColors.surface} 100%)`,
        backgroundSize: "200% 100%",
        animation: `${shimmerKeyframes} 1.6s linear infinite`,
      }}
    />
  );
}

function MensagemDeNenhumPedido() {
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
      }}
    >
      <Box component="p" sx={{ m: 0, fontSize: 17, fontWeight: 500 }}>
        Você ainda não fez nenhum pedido.
      </Box>
      <Box component="p" sx={{ m: 0, color: designColors.textMuted, fontSize: 14 }}>
        Quando finalizar uma compra, ela aparece aqui com data, total e itens.
      </Box>
    </Box>
  );
}

export function ListaDeHistoricoDePedidos() {
  const dispatch = useAppDispatch();
  const { items: orders, status, error } = useAppSelector((state) => state.orders);
  const isLoadingFirstTime = (status === "loading" || status === "idle") && orders.length === 0;

  return (
    <Box
      component="section"
      aria-labelledby="titulo-pedidos"
      sx={{ ...pageContainerStyle, pt: { xs: 3, sm: 4 }, pb: 6, animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing}` }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
        <Box component="nav" aria-label="Você está em" sx={{ display: "flex", alignItems: "center", gap: 1, fontSize: 14, color: designColors.textSubtle }}>
          <NextLink href="/">Início</NextLink>
          <IconeDivisaParaDireita size={14} />
          <span aria-current="page">Meus pedidos</span>
        </Box>
        <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 1.5, flexWrap: "wrap" }}>
          <Box
            component="h1"
            id="titulo-pedidos"
            sx={{ m: 0, fontFamily: displayFontFamily, fontSize: { xs: 40, md: "clamp(44px, 3.2vw, 60px)" }, fontWeight: 300, letterSpacing: "-0.03em" }}
          >
            Meus pedidos
          </Box>
          {orders.length > 0 && (
            <Box component="p" sx={{ m: 0, color: designColors.textMuted, fontSize: 14 }}>
              {pluralize(orders.length, "pedido", "pedidos")}, do mais recente ao mais antigo
            </Box>
          )}
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", lg: "repeat(auto-fill, minmax(560px, 1fr))" },
            gap: { xs: 2.5, xl: 3 },
            alignItems: "start",
          }}
        >
          {isLoadingFirstTime && [0, 1].map((skeletonIndex) => <EsqueletoDeCarregamentoDoPedido key={skeletonIndex} />)}
          {orders.map((order, orderIndex) => (
            <RevelarAoRolar key={order.id} delayInMilliseconds={Math.min(orderIndex, 3) * 80} sx={{ height: "100%" }}>
              <CartaoDePedido order={order} />
            </RevelarAoRolar>
          ))}
        </Box>

        {status === "failed" && (
          <Box
            role="alert"
            sx={{
              p: "24px",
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
            <Box component="p" sx={{ m: 0, fontWeight: 500, color: designColors.danger }}>
              Não deu para carregar seus pedidos.
            </Box>
            <Box component="p" sx={{ m: 0, fontSize: 14 }}>
              {error?.message}
            </Box>
            <Button variant="outlined" startIcon={<IconeDeAtualizar />} onClick={() => void dispatch(fetchOrderHistory())}>
              Tentar de novo
            </Button>
          </Box>
        )}

        {status === "succeeded" && orders.length === 0 && <MensagemDeNenhumPedido />}

        <Box sx={{ pt: 1 }}>
          <Button component={NextLink} href="/" variant="contained">
            Voltar às compras
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
