"use client";

import { useEffect, useState } from "react";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import ButtonBase from "@mui/material/ButtonBase";
import InputBase from "@mui/material/InputBase";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { selectCartItemCount } from "@/store/seletores";
import { changeSearchQuery, collapseCartDrawer, openAccountMenu, openCartDrawer } from "@/store/interfaceDaLojaSlice";
import { isAdministrator } from "@/store/contaSlice";
import { getNameInitials } from "@/utils/formatacaoDeTexto";
import { designColors, emphasizedEasing, pageContainerStyle, tabularNumbers, visuallyHiddenStyle } from "@/theme/tokensDeDesign";
import { badgeBumpKeyframes } from "@/theme/animacoes";
import { IconeDeBusca, IconeDeCarrinho, IconeDeEntrar } from "@/components/icons/IconesDeTraco";
import { SimboloDaMarca, NomeDaMarca } from "./LogoDaMarca";

const navigationLinkStyle = {
  position: "relative",
  minHeight: 44,
  px: 2,
  flex: "none",
  whiteSpace: "nowrap",
  borderRadius: 999,
  color: designColors.textMuted,
  fontSize: 15,
  display: "inline-flex",
  alignItems: "center",
  gap: 1,
  textDecoration: "none",
  transition: `color .2s, background-color .2s, transform .3s ${emphasizedEasing}`,
  "&:hover": { color: designColors.ink, backgroundColor: designColors.mint, transform: "translateY(-1px)" },
  "&[aria-current='page']": { color: designColors.forest, backgroundColor: designColors.mintStrong, fontWeight: 500 },
} as const;

const countPillStyle = {
  minWidth: 22,
  height: 22,
  px: "7px",
  borderRadius: "11px",
  fontSize: 12,
  fontWeight: 500,
  lineHeight: "22px",
  textAlign: "center",
  ...tabularNumbers,
} as const;

function useHasScrolledPastTop(): boolean {
  const [hasScrolled, setHasScrolled] = useState(false);
  useEffect(() => {
    const updateScrolledState = () => setHasScrolled(window.scrollY > 8);
    updateScrolledState();
    window.addEventListener("scroll", updateScrolledState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrolledState);
  }, []);
  return hasScrolled;
}

function CampoDeBuscaDoCabecalho() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const searchQuery = useAppSelector((state) => state.shopInterface.searchQuery);

  return (
    <Box
      component="label"
      sx={{
        order: { xs: 5, md: 0 },
        flex: { xs: "1 1 100%", md: "1 1 220px" },
        maxWidth: { xs: "none", md: 440, xl: 560 },
        ml: { xs: 0, md: "auto" },
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        height: 44,
        px: 2,
        borderRadius: 999,
        backgroundColor: designColors.pageBackground,
        border: `1px solid ${designColors.borderStrong}`,
        color: designColors.textSubtle,
        transition: `border-color .15s, background-color .15s, box-shadow .25s, flex-basis .4s ${emphasizedEasing}`,
        "&:hover": { borderColor: "#A9C7A0" },
        "&:focus-within": {
          borderColor: designColors.green,
          backgroundColor: designColors.surface,
          boxShadow: "0 0 0 4px rgba(34,197,94,.14)",
        },
        "&:focus-within svg": { color: designColors.greenDeep, transform: "scale(1.1) rotate(-8deg)" },
        "& svg": { transition: `transform .3s ${emphasizedEasing}, color .2s` },
      }}
    >
      <IconeDeBusca />
      <Box component="span" sx={visuallyHiddenStyle}>
        Buscar produtos por nome
      </Box>
      <InputBase
        type="search"
        placeholder="Buscar produtos"
        value={searchQuery}
        onChange={(event) => {
          dispatch(changeSearchQuery(event.target.value));
          if (pathname !== "/") router.push("/#produtos");
        }}
        sx={{ flex: 1, minWidth: 0, fontSize: 15, color: designColors.ink }}
      />
    </Box>
  );
}

function BotaoDoCarrinhoNoCabecalho() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const pathname = usePathname();
  const cartItemCount = useAppSelector(selectCartItemCount);
  const isCartDrawerOpen = useAppSelector((state) => state.shopInterface.isCartDrawerOpen);
  const hasItems = cartItemCount > 0;

  return (
    <Button
      variant="outlined"
      aria-controls="carrinho"
      aria-expanded={isCartDrawerOpen}
      onClick={() => {
        if (isCartDrawerOpen) {
          dispatch(collapseCartDrawer());
          return;
        }
        if (pathname !== "/") router.push("/");
        dispatch(openCartDrawer());
      }}
      sx={{
        order: { xs: 2, md: 0 },
        ml: { xs: "auto", md: 0 },
        px: { xs: 1.75, sm: 2.5 },
        "& .header-cart-label": { display: { xs: "none", sm: "inline" } },
        "& .header-cart-icon": { transition: `transform .4s ${emphasizedEasing}` },
        "&:hover .header-cart-icon": { transform: "translateX(-2px) rotate(-8deg)" },
      }}
    >
      <Box component="span" className="header-cart-icon" sx={{ display: "inline-flex" }}>
        <IconeDeCarrinho />
      </Box>
      <span className="header-cart-label">Carrinho</span>
      <Box
        key={cartItemCount}
        component="span"
        sx={{
          ...countPillStyle,
          backgroundColor: hasItems ? designColors.green : designColors.mint,
          color: hasItems ? designColors.onGreen : designColors.forest,
          animation: `${badgeBumpKeyframes} .5s ${emphasizedEasing}`,
        }}
      >
        {cartItemCount}
      </Box>
    </Button>
  );
}

function BotaoDaContaNoCabecalho() {
  const dispatch = useAppDispatch();
  const signedInProfile = useAppSelector((state) => state.account.signedInProfile);
  const isAccountMenuOpen = useAppSelector((state) => state.shopInterface.isAccountMenuOpen);

  if (!signedInProfile) {
    return (
      <Button component={NextLink} href="/entrar" variant="contained" color="primary" startIcon={<IconeDeEntrar />} sx={{ order: { xs: 3, md: 0 } }}>
        Entrar
      </Button>
    );
  }

  return (
    <ButtonBase
      onClick={() => dispatch(openAccountMenu())}
      aria-haspopup="dialog"
      aria-expanded={isAccountMenuOpen}
      aria-controls="menu-da-conta"
      aria-label={`Abrir menu da conta de ${signedInProfile.fullName}`}
      sx={{
        order: { xs: 3, md: 0 },
        width: 44,
        height: 44,
        borderRadius: "22px",
        flex: "none",
        backgroundColor: designColors.green,
        color: designColors.onGreen,
        fontSize: 15,
        fontWeight: 500,
        boxShadow: `0 0 0 3px #FFFFFF, 0 0 0 5px ${designColors.mintBorder}`,
        transition: `box-shadow .2s, transform .3s ${emphasizedEasing}`,
        "&:hover": { boxShadow: `0 0 0 3px #FFFFFF, 0 0 0 5px ${designColors.green}`, transform: "scale(1.06)" },
        "&:active": { transform: "scale(.95)" },
        "&[aria-expanded='true']": { boxShadow: `0 0 0 3px #FFFFFF, 0 0 0 5px ${designColors.greenDeep}` },
      }}
    >
      {getNameInitials(signedInProfile.fullName)}
    </ButtonBase>
  );
}

export function CabecalhoDoSite() {
  const pathname = usePathname();
  const hasScrolledPastTop = useHasScrolledPastTop();
  const orderCount = useAppSelector((state) => state.orders.items.length);
  const isSignedInAsAdministrator = useAppSelector((state) => isAdministrator(state.account.signedInProfile));

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: 0,
        zIndex: 10,
        backgroundColor: hasScrolledPastTop ? "rgba(255,255,255,.82)" : "rgba(255,255,255,.95)",
        backdropFilter: "saturate(1.4) blur(14px)",
        borderBottom: `1px solid ${designColors.border}`,
        boxShadow: hasScrolledPastTop ? "0 10px 30px -22px rgba(16,41,26,.45)" : "none",
        transition: "box-shadow .3s, background-color .3s",
      }}
    >
      <Box
        sx={{
          ...pageContainerStyle,
          py: hasScrolledPastTop ? 1.25 : 1.75,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "12px 24px",
          transition: `padding .3s ${emphasizedEasing}`,
        }}
      >
        <Box
          component={NextLink}
          href="/"
          aria-label="ótimo, mercado saudável — início"
          sx={{ order: { xs: 1, md: 0 }, display: "flex", alignItems: "center", gap: 1.25, textDecoration: "none" }}
        >
          <SimboloDaMarca />
          <NomeDaMarca />
        </Box>
        <Box
          component="nav"
          aria-label="Principal"
          sx={{
            order: { xs: 4, md: 0 },
            flex: { xs: "1 1 100%", md: "0 1 auto" },
            display: "flex",
            gap: 0.5,
            overflowX: "auto",
            scrollbarWidth: "none",
            "&::-webkit-scrollbar": { display: "none" },
          }}
        >
          <Box component={NextLink} href="/" aria-current={pathname === "/" ? "page" : undefined} sx={navigationLinkStyle}>
            Início
          </Box>
          <Box component={NextLink} href="/#produtos" sx={navigationLinkStyle}>
            Produtos
          </Box>
          <Box
            component={NextLink}
            href="/pedidos"
            aria-current={pathname === "/pedidos" ? "page" : undefined}
            sx={navigationLinkStyle}
          >
            Meus pedidos
            <Box component="span" sx={{ ...countPillStyle, backgroundColor: designColors.mint, color: designColors.forest }}>
              {orderCount}
            </Box>
          </Box>
          {isSignedInAsAdministrator && (
            <Box
              component={NextLink}
              href="/admin/produtos"
              aria-current={pathname === "/admin/produtos" ? "page" : undefined}
              sx={navigationLinkStyle}
            >
              Administração
            </Box>
          )}
        </Box>
        <CampoDeBuscaDoCabecalho />
        <BotaoDoCarrinhoNoCabecalho />
        <BotaoDaContaNoCabecalho />
      </Box>
    </Box>
  );
}
