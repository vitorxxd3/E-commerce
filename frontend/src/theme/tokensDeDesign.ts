export const designColors = {
  ink: "#10291A",
  inkSoft: "#2F4A39",
  textMuted: "#4E6656",
  textSubtle: "#5E7566",
  pageBackground: "#F5FAF2",
  surface: "#FFFFFF",
  surfaceTinted: "#F7FBF5",
  tableHeaderBackground: "#FAFCF8",
  border: "#E2ECDD",
  borderStrong: "#CFDFC8",
  borderSoft: "#EEF4EB",
  mint: "#EAF5E4",
  mintStrong: "#DCFCE7",
  mintBorder: "#BBF7D0",
  mintAccent: "#86EFAC",
  green: "#22C55E",
  greenHover: "#2ED36B",
  greenDeep: "#15803D",
  forest: "#14532D",
  onGreen: "#052E16",
  disabledBackground: "#E3EBDF",
  disabledIcon: "#B5C6AE",
  stockBarEmpty: "#DCE7D6",
  footerBackground: "#0E3B21",
  footerText: "#E3F5E8",
  footerTextMuted: "#A7CDB2",
  footerAccentDark: "#17542F",
  footerDivider: "#1F5A38",
  footerButtonBorder: "#2A6B45",
  footerButtonHover: "#124A29",
  danger: "#B42318",
  dangerBackground: "#FEF3F2",
  dangerBorder: "#FDA29B",
  dangerBorderSoft: "#FDE2DF",
  dangerText: "#7A271A",
  dangerStrong: "#F04438",
  warning: "#B45309",
  warningBar: "#F59E0B",
} as const;

export const displayFontFamily = 'Outfit, Inter, system-ui, sans-serif';
export const bodyFontFamily = 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif';

export const emphasizedEasing = "cubic-bezier(.16,1,.3,1)";
export const springEasing = "cubic-bezier(.34,1.56,.64,1)";

export const tabularNumbers = { fontVariantNumeric: "tabular-nums" } as const;

export const displayTextStyle = {
  fontFamily: displayFontFamily,
  letterSpacing: "-0.015em",
} as const;

export const visuallyHiddenStyle = {
  position: "absolute",
  top: 0,
  left: 0,
  width: 1,
  height: 1,
  margin: "-1px",
  padding: 0,
  border: 0,
  overflow: "hidden",
  clip: "rect(0 0 0 0)",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const;

export const pageMaxWidthInPixels = 2240;

export const pageHorizontalPadding = { xs: 2, sm: 4, lg: 6, xl: 10 } as const;

export const pageContainerStyle = {
  width: "100%",
  maxWidth: pageMaxWidthInPixels,
  mx: "auto",
  px: pageHorizontalPadding,
} as const;
