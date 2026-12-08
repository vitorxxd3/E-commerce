"use client";

import Box from "@mui/material/Box";
import Pagination from "@mui/material/Pagination";
import type { ProductPage } from "@/store/seletores";
import { designColors, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";

interface PaginacaoDeProdutosProps {
  productPage: ProductPage;
  onChangePage: (page: number) => void;
}

export function PaginacaoDeProdutos({ productPage, onChangePage }: PaginacaoDeProdutosProps) {
  if (productPage.totalProductCount === 0) return null;

  return (
    <Box
      component="nav"
      aria-label="Paginação de produtos"
      sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 2, pt: 1 }}
    >
      <Box component="p" aria-live="polite" sx={{ m: 0, fontSize: 14, color: designColors.textMuted, ...tabularNumbers }}>
        Mostrando {productPage.firstItemPosition}–{productPage.lastItemPosition} de {productPage.totalProductCount}
      </Box>
      {productPage.pageCount > 1 && (
        <Pagination
          count={productPage.pageCount}
          page={productPage.currentPage}
          onChange={(_, page) => onChangePage(page)}
          shape="circular"
          siblingCount={1}
          getItemAriaLabel={(type, page, selected) => {
            if (type === "previous") return "Página anterior";
            if (type === "next") return "Próxima página";
            if (type === "page") return selected ? `Página ${page}, atual` : `Ir para a página ${page}`;
            return "Mais páginas";
          }}
          sx={{
            "& .MuiPaginationItem-root": {
              minWidth: 44,
              height: 44,
              borderRadius: 999,
              fontSize: 15,
              color: designColors.inkSoft,
              border: `1px solid ${designColors.borderStrong}`,
              backgroundColor: designColors.surface,
              transition: `background-color .2s, border-color .2s, color .2s, transform .35s ${emphasizedEasing}`,
              ...tabularNumbers,
            },
            "& .MuiPaginationItem-ellipsis": { border: 0, backgroundColor: "transparent" },
            "& .MuiPaginationItem-root:hover": {
              borderColor: designColors.green,
              backgroundColor: designColors.mint,
              transform: "translateY(-2px)",
            },
            "& .MuiPaginationItem-root.Mui-selected": {
              backgroundColor: designColors.forest,
              borderColor: designColors.forest,
              color: "#FFFFFF",
            },
            "& .MuiPaginationItem-root.Mui-selected:hover": { backgroundColor: designColors.forest },
          }}
        />
      )}
    </Box>
  );
}
