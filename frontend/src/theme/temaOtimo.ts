"use client";

import { createTheme } from "@mui/material/styles";
import {
  bodyFontFamily,
  designColors,
  displayFontFamily,
  emphasizedEasing,
} from "./tokensDeDesign";

export const otimoTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: designColors.green,
      light: designColors.greenHover,
      dark: designColors.greenDeep,
      contrastText: designColors.onGreen,
    },
    secondary: {
      main: designColors.forest,
      contrastText: "#FFFFFF",
    },
    error: {
      main: designColors.danger,
      light: designColors.dangerBackground,
    },
    warning: {
      main: designColors.warning,
    },
    success: {
      main: designColors.greenDeep,
    },
    background: {
      default: designColors.pageBackground,
      paper: designColors.surface,
    },
    text: {
      primary: designColors.ink,
      secondary: designColors.textMuted,
      disabled: designColors.textSubtle,
    },
    divider: designColors.border,
  },
  shape: {
    borderRadius: 16,
  },
  typography: {
    fontFamily: bodyFontFamily,
    h1: { fontFamily: displayFontFamily, fontWeight: 300, letterSpacing: "-0.035em" },
    h2: { fontFamily: displayFontFamily, fontWeight: 300, letterSpacing: "-0.025em" },
    h3: { fontFamily: displayFontFamily, fontWeight: 400, letterSpacing: "-0.02em" },
    h4: { fontFamily: displayFontFamily, fontWeight: 400, letterSpacing: "-0.015em" },
    button: { textTransform: "none", fontWeight: 500 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: designColors.pageBackground,
          color: designColors.ink,
          WebkitFontSmoothing: "antialiased",
          caretColor: designColors.greenDeep,
        },
        "::selection": {
          background: designColors.mintBorder,
          color: designColors.ink,
        },
        ":focus-visible": {
          outline: `2px solid ${designColors.greenDeep}`,
          outlineOffset: 2,
        },
        a: {
          color: designColors.greenDeep,
        },
        "a:hover": {
          color: designColors.forest,
        },
        "@media (prefers-reduced-motion: reduce)": {
          "*, *::before, *::after": {
            animationDuration: "0.01ms !important",
            animationIterationCount: "1 !important",
            transitionDuration: "0.01ms !important",
            scrollBehavior: "auto !important",
          },
        },
      },
    },
    MuiButtonBase: {
      defaultProps: {
        disableRipple: true,
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          minHeight: 44,
          padding: "0 20px",
          borderRadius: 999,
          fontSize: 15,
          lineHeight: 1,
          gap: 8,
          transition: `background-color .15s ease-out, border-color .15s ease-out, box-shadow .2s ease-out, transform .2s ${emphasizedEasing}`,
          "&:active:not(:disabled)": {
            transform: "translateY(1px) scale(.985)",
          },
          "& .MuiButton-startIcon, & .MuiButton-endIcon": {
            margin: 0,
            transition: `transform .3s ${emphasizedEasing}`,
          },
        },
        sizeLarge: {
          minHeight: 52,
          padding: "0 26px",
          fontSize: 16,
        },
        contained: {
          backgroundColor: designColors.green,
          color: designColors.onGreen,
          boxShadow: "0 6px 16px -8px rgba(22,163,74,.7)",
          "&:hover": {
            backgroundColor: designColors.greenHover,
            boxShadow: "0 12px 24px -10px rgba(22,163,74,.85)",
            transform: "translateY(-1px)",
          },
          "&.Mui-disabled": {
            backgroundColor: designColors.disabledBackground,
            color: designColors.textSubtle,
            boxShadow: "none",
          },
        },
        outlined: {
          backgroundColor: designColors.surface,
          color: designColors.ink,
          borderColor: designColors.borderStrong,
          "&:hover": {
            backgroundColor: designColors.surface,
            borderColor: designColors.green,
            transform: "translateY(-1px)",
          },
          "&.Mui-disabled": {
            color: designColors.textSubtle,
            backgroundColor: "#F1F5EF",
            borderColor: designColors.border,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          width: 44,
          height: 44,
          transition: `background-color .15s, color .15s, transform .25s ${emphasizedEasing}`,
          "&:active": { transform: "scale(.92)" },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          fontSize: 14,
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 24,
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "filled",
        fullWidth: true,
      },
    },
    MuiFilledInput: {
      defaultProps: {
        disableUnderline: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 14,
          border: `1.5px solid ${designColors.borderStrong}`,
          backgroundColor: designColors.surface,
          transition: "border-color .2s, box-shadow .2s, background-color .2s",
          "&:hover": {
            backgroundColor: designColors.surface,
            borderColor: "#A9C7A0",
          },
          "&.Mui-focused": {
            backgroundColor: designColors.surface,
            borderColor: designColors.green,
            boxShadow: "0 0 0 4px rgba(34,197,94,.16)",
          },
          "&.Mui-error": {
            borderColor: designColors.dangerStrong,
          },
          "&.Mui-error.Mui-focused": {
            boxShadow: "0 0 0 4px rgba(240,68,56,.14)",
          },
          "&.Mui-disabled": {
            backgroundColor: "#F1F5EF",
          },
        },
        input: {
          fontSize: 15,
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: designColors.textSubtle,
          "&.Mui-focused": { color: designColors.greenDeep },
          "&.Mui-error": { color: designColors.danger },
        },
      },
    },
    MuiFormHelperText: {
      styleOverrides: {
        root: {
          marginLeft: 4,
          fontSize: 12.5,
          "&.Mui-error": { color: designColors.danger },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: designColors.textSubtle,
          fontSize: 13,
          fontWeight: 400,
          padding: "10px 24px",
          borderBottom: `1px solid ${designColors.border}`,
          backgroundColor: designColors.tableHeaderBackground,
        },
        body: {
          fontSize: 14,
          padding: "13px 24px",
          borderBottom: `1px solid ${designColors.borderSoft}`,
          color: designColors.ink,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: designColors.ink,
          fontSize: 12,
          borderRadius: 8,
        },
      },
    },
  },
});
