"use client";

import Box from "@mui/material/Box";
import ButtonBase from "@mui/material/ButtonBase";
import { useAppDispatch, useAppSelector } from "@/store/hooksTipados";
import { selectCategoryFilterOptions } from "@/store/seletores";
import { selectCategory } from "@/store/interfaceDaLojaSlice";
import { designColors, emphasizedEasing, tabularNumbers } from "@/theme/tokensDeDesign";

export function FiltroDeCategorias() {
  const dispatch = useAppDispatch();
  const categoryOptions = useAppSelector(selectCategoryFilterOptions);
  const selectedCategory = useAppSelector((state) => state.shopInterface.selectedCategory);

  return (
    <Box role="group" aria-label="Filtrar por categoria" sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
      {categoryOptions.map((option) => {
        const isPressed = option.category === selectedCategory;
        return (
          <ButtonBase
            key={option.label}
            aria-pressed={isPressed}
            onClick={() => dispatch(selectCategory(isPressed || option.category === null ? null : option.category))}
            sx={{
              minHeight: 40,
              px: 2,
              borderRadius: 999,
              border: `1px solid ${isPressed ? designColors.forest : designColors.borderStrong}`,
              backgroundColor: isPressed ? designColors.forest : designColors.surface,
              color: isPressed ? "#FFFFFF" : designColors.inkSoft,
              fontSize: 14,
              gap: 1,
              transition: `border-color .15s, background-color .25s, color .25s, transform .35s ${emphasizedEasing}`,
              "&:hover": { borderColor: isPressed ? designColors.forest : designColors.green, transform: "translateY(-2px)" },
              "&:active": { transform: "scale(.96)" },
            }}
          >
            {option.label}
            <Box
              component="span"
              sx={{ fontSize: 13, color: isPressed ? designColors.mintBorder : designColors.textSubtle, ...tabularNumbers }}
            >
              {option.productCount}
            </Box>
          </ButtonBase>
        );
      })}
    </Box>
  );
}
