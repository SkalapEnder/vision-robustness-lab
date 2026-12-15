"use client";

import { createTheme } from "@mui/material/styles";

export const COLOR_SCHEME_ATTRIBUTE = "data-color-scheme";

// Цвета повторяют токены из globals.css: палитра MUI рассчитывает по ним оттенки и принимает только готовые значения.
export const theme = createTheme({
  cssVariables: { colorSchemeSelector: COLOR_SCHEME_ATTRIBUTE },
  colorSchemes: {
    light: {
      palette: {
        primary: { main: "#1b64be" },
        background: { default: "#f9f9f9", paper: "#ffffff" },
      },
    },
    dark: {
      palette: {
        primary: { main: "#6aabf1" },
        background: { default: "#0b0b0b", paper: "#191919" },
      },
    },
  },
  shape: { borderRadius: 8 },
  typography: {
    fontFamily: "var(--font-geist-sans), Arial, sans-serif",
    button: { textTransform: "none" },
  },
});
