import Box, { type BoxProps } from "@mui/material/Box";
import type { Product } from "@/types/modelosDaLoja";
import { getProductSymbol, getProductTileColors } from "@/utils/aparenciaDoProduto";
import { formatProductCode } from "@/utils/formatacaoDeTexto";
import { designColors, displayFontFamily, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";

interface BlocoDeSimboloDoProdutoProps extends Omit<BoxProps, "children"> {
  product: Product;
  symbolFontSize?: number;
}

export function SeloEsgotado() {
  return (
    <Box
      component="span"
      sx={{
        position: "absolute",
        top: 10,
        right: 10,
        px: 1.25,
        py: "5px",
        borderRadius: 999,
        backgroundColor: designColors.surface,
        color: designColors.textMuted,
        fontSize: 12,
        fontWeight: 500,
        border: `1px solid ${designColors.border}`,
      }}
    >
      Esgotado
    </Box>
  );
}

export function BlocoDeSimboloDoProduto({ product, symbolFontSize = 56, sx, ...boxProps }: BlocoDeSimboloDoProdutoProps) {
  const isSoldOut = product.stock === 0;
  const tileColors = getProductTileColors(product, isSoldOut);
  return (
    <Box
      sx={[
        {
          position: "relative",
          borderRadius: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          backgroundColor: tileColors.background,
          color: tileColors.foreground,
          "&::before": {
            content: '""',
            position: "absolute",
            width: "70%",
            aspectRatio: "1",
            borderRadius: "50%",
            background: tileColors.accent,
            opacity: 0.18,
            filter: "blur(18px)",
            transform: "translate(40%, 45%)",
            transition: `transform .8s ${emphasizedEasing}, opacity .6s`,
          },
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...boxProps}
    >
      <Box component="span" sx={{ position: "absolute", top: 10, left: 12, fontSize: 12, fontWeight: 500, opacity: 0.75, ...tabularNumbers }}>
        {formatProductCode(product.id)}
      </Box>
      <Box
        component="span"
        aria-hidden="true"
        className="product-tile-symbol"
        sx={{
          position: "relative",
          fontFamily: displayFontFamily,
          fontSize: symbolFontSize,
          fontWeight: 300,
          lineHeight: 1,
          letterSpacing: "-0.03em",
          transition: `transform .6s ${emphasizedEasing}`,
        }}
      >
        {getProductSymbol(product.name)}
      </Box>
      <Box component="span" sx={{ position: "absolute", bottom: 10, left: 12, fontSize: 12, opacity: 0.85 }}>
        {product.category}
      </Box>
      {isSoldOut && <SeloEsgotado />}
    </Box>
  );
}
