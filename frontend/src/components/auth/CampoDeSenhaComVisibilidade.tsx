"use client";

import { useState } from "react";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import TextField, { type TextFieldProps } from "@mui/material/TextField";
import { designColors } from "@/theme/tokensDeDesign";
import { IconeDeOlho, IconeDeOlhoRiscado } from "@/components/icons/IconesDeTraco";

export function CampoDeSenhaComVisibilidade(textFieldProps: TextFieldProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  return (
    <TextField
      {...textFieldProps}
      type={isPasswordVisible ? "text" : "password"}
      slotProps={{
        ...textFieldProps.slotProps,
        input: {
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
                aria-label={isPasswordVisible ? "Esconder senha" : "Mostrar senha"}
                aria-pressed={isPasswordVisible}
                edge="end"
                sx={{ width: 38, height: 38, borderRadius: "12px", color: designColors.textMuted, "&:hover": { backgroundColor: "#F1F6EE", color: designColors.ink } }}
              >
                {isPasswordVisible ? <IconeDeOlhoRiscado size={20} /> : <IconeDeOlho size={20} />}
              </IconButton>
            </InputAdornment>
          ),
        },
      }}
    />
  );
}
