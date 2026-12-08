"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import type { ReactNode } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { closeAccountMenu } from "@/store/interfaceDaLojaSlice";
import { isAdministrator, signOut } from "@/store/contaSlice";
import { getNameInitials, pluralize } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";
import { fadeSlideUpKeyframes } from "@/theme/animacoes";
import {
  IconeDeEditarPerfil,
  IconeDeFechar,
  IconeDeMais,
  IconeDeRecibo,
  IconeDeSair,
  IconeDivisaParaDireita,
} from "@/components/icons/IconesDeTraco";

interface ItemDoMenuDaContaProps {
  icon: ReactNode;
  title: string;
  description?: string;
  href: string;
  isDanger?: boolean;
  onClick: () => void;
}

function ItemDoMenuDaConta({ icon, title, description, href, isDanger = false, onClick }: ItemDoMenuDaContaProps) {
  const accentColor = isDanger ? designColors.danger : designColors.forest;
  return (
    <ButtonBase
      component={NextLink}
      href={href}
      onClick={onClick}
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 1.75,
        width: "100%",
        minHeight: 60,
        px: 1.75,
        borderRadius: "18px",
        border: `1px solid ${isDanger ? designColors.dangerBorderSoft : designColors.border}`,
        backgroundColor: designColors.surface,
        color: isDanger ? designColors.danger : designColors.ink,
        textDecoration: "none",
        fontSize: 15,
        fontWeight: 500,
        lineHeight: 1.2,
        textAlign: "left",
        transition: `border-color .15s, background-color .15s, transform .35s ${emphasizedEasing}`,
        "& .account-menu-chevron": { transition: `transform .35s ${emphasizedEasing}` },
        "&:hover": {
          borderColor: isDanger ? designColors.dangerBorder : designColors.mintAccent,
          backgroundColor: isDanger ? designColors.dangerBackground : designColors.surfaceTinted,
          color: isDanger ? designColors.danger : designColors.ink,
          transform: "translateX(-4px)",
        },
        "&:hover .account-menu-chevron": { transform: "translateX(4px)" },
        "&:active": { transform: "scale(.99)" },
      }}
    >
      <Box
        component="span"
        sx={{
          width: 38,
          height: 38,
          borderRadius: "12px",
          backgroundColor: isDanger ? designColors.dangerBackground : designColors.mint,
          color: accentColor,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: "none",
        }}
      >
        {icon}
      </Box>
      <span>
        <Box component="span" sx={{ display: "block" }}>
          {title}
        </Box>
        {description && (
          <Box component="span" sx={{ display: "block", fontSize: 13, fontWeight: 400, color: designColors.textSubtle, mt: "2px", ...tabularNumbers }}>
            {description}
          </Box>
        )}
      </span>
      {!isDanger && (
        <Box component="span" className="account-menu-chevron" sx={{ ml: "auto", color: designColors.textSubtle, display: "inline-flex" }}>
          <IconeDivisaParaDireita />
        </Box>
      )}
    </ButtonBase>
  );
}

export function GavetaDoMenuDaConta() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isAccountMenuOpen = useAppSelector((state) => state.shopInterface.isAccountMenuOpen);
  const signedInProfile = useAppSelector((state) => state.account.signedInProfile);
  const orderCount = useAppSelector((state) => state.orders.items.length);
  const closeMenu = () => dispatch(closeAccountMenu());

  if (!signedInProfile) return null;
  const { address } = signedInProfile;

  return (
    <Drawer
      anchor="right"
      open={isAccountMenuOpen}
      onClose={closeMenu}
      transitionDuration={{ enter: 450, exit: 300 }}
      slotProps={{
        paper: {
          id: "menu-da-conta",
          "aria-labelledby": "titulo-menu-da-conta",
          sx: {
            width: { xs: "100%", sm: 400 },
            borderBottomLeftRadius: { sm: "24px" },
            boxShadow: "-24px 0 60px -30px rgba(16,41,26,.4)",
          },
        },
        backdrop: { sx: { backgroundColor: "rgba(16,41,26,.35)", backdropFilter: "blur(2px)" } },
        transition: { easing: { enter: emphasizedEasing, exit: emphasizedEasing } },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", p: "16px 12px 8px 24px" }}>
        <Box component="h2" id="titulo-menu-da-conta" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 24, fontWeight: 400 }}>
          Minha conta
        </Box>
        <IconButton
          onClick={closeMenu}
          aria-label="Fechar menu da conta"
          sx={{ color: designColors.textMuted, "&:hover": { backgroundColor: designColors.mint, color: designColors.ink, transform: "rotate(90deg)" } }}
        >
          <IconeDeFechar size={20} />
        </IconButton>
      </Box>
      <Box
        sx={{
          p: "8px 24px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 2.25,
          "& > *": { animation: `${fadeSlideUpKeyframes} .5s ${emphasizedEasing} both` },
          "& > *:nth-of-type(2)": { animationDelay: ".07s" },
          "& > *:nth-of-type(3)": { animationDelay: ".14s" },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            component="span"
            sx={{
              width: 64,
              height: 64,
              borderRadius: "32px",
              backgroundColor: designColors.green,
              color: designColors.onGreen,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: displayFontFamily,
              fontSize: 26,
              flex: "none",
              boxShadow: `0 0 0 4px ${designColors.mintStrong}`,
            }}
          >
            {getNameInitials(signedInProfile.fullName)}
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Box component="p" sx={{ m: 0, fontFamily: displayFontFamily, fontSize: 22 }}>
              {signedInProfile.fullName}
            </Box>
            <Box component="p" sx={{ m: "2px 0 0", fontSize: 14, color: designColors.textMuted, wordBreak: "break-all" }}>
              {signedInProfile.email}
            </Box>
          </Box>
        </Box>
        <Box
          component="dl"
          sx={{
            m: 0,
            display: "flex",
            flexDirection: "column",
            gap: 1.75,
            p: 2.25,
            borderRadius: "18px",
            backgroundColor: designColors.pageBackground,
            "& dt": { fontSize: 12, color: designColors.textSubtle, mb: "3px" },
            "& dd": { m: 0, fontSize: 14, lineHeight: 1.5 },
          }}
        >
          <div>
            <dt>Celular</dt>
            <Box component="dd" sx={tabularNumbers}>
              {signedInProfile.phone}
            </Box>
          </div>
          <div>
            <dt>Endereço de entrega</dt>
            <dd>
              {address.street}, {address.number}
              {address.complement ? ` — ${address.complement}` : ""}
              <br />
              {address.district}, {address.city}/{address.state} · CEP {address.postalCode}
            </dd>
          </div>
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.25 }}>
          <ItemDoMenuDaConta
            icon={<IconeDeEditarPerfil />}
            title="Editar perfil"
            description="Dados, endereço e senha"
            href="/perfil"
            onClick={closeMenu}
          />
          <ItemDoMenuDaConta
            icon={<IconeDeRecibo />}
            title="Meus pedidos"
            description={pluralize(orderCount, "pedido feito", "pedidos feitos")}
            href="/pedidos"
            onClick={closeMenu}
          />
          {isAdministrator(signedInProfile) && (
            <ItemDoMenuDaConta
              icon={<IconeDeMais />}
              title="Administrar produtos"
              description="Cadastrar e editar o catálogo"
              href="/admin/produtos"
              onClick={closeMenu}
            />
          )}
          <ItemDoMenuDaConta
            icon={<IconeDeSair />}
            title="Sair da conta"
            href="/entrar"
            isDanger
            onClick={() => {
              closeMenu();
              dispatch(signOut());
              router.push("/entrar");
            }}
          />
        </Box>
      </Box>
    </Drawer>
  );
}
