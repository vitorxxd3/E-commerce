import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import { CabecalhoDoSite } from "./CabecalhoDoSite";
import { RodapeDoSite } from "./RodapeDoSite";
import { GavetaDoCarrinho } from "@/components/cart/GavetaDoCarrinho";
import { BotaoFlutuanteDoCarrinho } from "@/components/cart/BotaoFlutuanteDoCarrinho";
import { GavetaDoMenuDaConta } from "@/components/account/GavetaDoMenuDaConta";
import { DialogoDeDetalhesDoProduto } from "@/components/catalog/DialogoDeDetalhesDoProduto";

export function EstruturaDaLoja({ children }: { children: ReactNode }) {
  return (
    <Box id="topo" sx={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <CabecalhoDoSite />
      <Box component="main" sx={{ flex: 1 }}>
        {children}
      </Box>
      <RodapeDoSite />
      <GavetaDoCarrinho />
      <BotaoFlutuanteDoCarrinho />
      <GavetaDoMenuDaConta />
      <DialogoDeDetalhesDoProduto />
    </Box>
  );
}
