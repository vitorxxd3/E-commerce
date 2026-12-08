import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import type { Product } from "@/types/modelosDaLoja";
import type { ProductCartControls } from "@/store/useControlesDoCarrinhoDoProduto";
import { designColors, emphasizedEasing } from "@/theme/tokensDeDesign";
import { fadeSlideUpKeyframes } from "@/theme/animacoes";
import { IconeDeMais } from "@/components/icons/IconesDeTraco";
import { SeletorDeQuantidade } from "./SeletorDeQuantidade";

interface AcoesDeCompraDoCartaoProps {
  product: Product;
  cartControls: ProductCartControls;
  addButtonLabel?: string;
  stepperNotePlacement?: "start" | "end";
  fullWidth?: boolean;
}

export function AcoesDeCompraDoCartao({
  product,
  cartControls,
  addButtonLabel = "Adicionar",
  stepperNotePlacement = "end",
  fullWidth = true,
}: AcoesDeCompraDoCartaoProps) {
  if (cartControls.isSoldOut) {
    return (
      <Button variant="outlined" disabled sx={{ width: fullWidth ? "100%" : "auto" }}>
        Esgotado
      </Button>
    );
  }

  if (!cartControls.isInCart) {
    return (
      <Button
        variant="contained"
        size={fullWidth ? "medium" : "large"}
        onClick={cartControls.addFirstUnitToCart}
        aria-label={`Adicionar ${product.name} ao carrinho`}
        startIcon={<IconeDeMais />}
        sx={{
          width: fullWidth ? "100%" : "auto",
          "&:hover .MuiButton-startIcon": { transform: "rotate(90deg) scale(1.1)" },
        }}
      >
        {addButtonLabel}
      </Button>
    );
  }

  const stockLimitNote = (
    <Box
      component="span"
      sx={{
        fontSize: 13,
        color: cartControls.hasReachedStockLimit ? designColors.warning : designColors.textMuted,
        transition: "color .2s",
      }}
    >
      {cartControls.hasReachedStockLimit ? "Limite do estoque" : "no carrinho"}
    </Box>
  );

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.25,
        animation: `${fadeSlideUpKeyframes} .4s ${emphasizedEasing}`,
      }}
    >
      {stepperNotePlacement === "start" && stockLimitNote}
      <SeletorDeQuantidade
        productName={product.name}
        groupLabel={`Quantidade de ${product.name} no carrinho`}
        quantity={cartControls.quantityInCart}
        canIncrease={cartControls.canIncrease}
        onDecrease={cartControls.decreaseQuantity}
        onIncrease={cartControls.increaseQuantity}
      />
      {stepperNotePlacement === "end" && stockLimitNote}
    </Box>
  );
}
