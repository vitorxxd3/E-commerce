import Box from "@mui/material/Box";
import { describeStock } from "@/utils/aparenciaDoProduto";
import { designColors, springEasing } from "@/theme/tokensDeDesign";
import { stockBarGrowKeyframes } from "@/theme/animacoes";

const stockBarHeightsInPixels = [5, 8, 10, 13];

export function IndicadorDeNivelDeEstoque({ stock }: { stock: number }) {
  const stockPresentation = describeStock(stock);
  return (
    <Box
      component="span"
      sx={{ display: "inline-flex", alignItems: "center", gap: "7px", fontSize: 13, whiteSpace: "nowrap", color: stockPresentation.textColor }}
    >
      <Box
        component="span"
        aria-hidden="true"
        sx={{ display: "inline-flex", alignItems: "flex-end", gap: "2px", height: 13, color: stockPresentation.barColor }}
      >
        {stockBarHeightsInPixels.map((barHeight, barIndex) => {
          const isFilled = barIndex < stockPresentation.level;
          return (
            <Box
              key={barHeight}
              component="span"
              sx={{
                width: 4,
                height: barHeight,
                borderRadius: "1.5px",
                backgroundColor: isFilled ? "currentColor" : designColors.stockBarEmpty,
                transformOrigin: "bottom",
                transition: "background-color .4s",
                animation: isFilled ? `${stockBarGrowKeyframes} .7s ${springEasing} both` : "none",
                animationDelay: `${barIndex * 90}ms`,
              }}
            />
          );
        })}
      </Box>
      {stockPresentation.label}
    </Box>
  );
}
