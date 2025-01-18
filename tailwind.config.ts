import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {},
    extend: {
      colors: {
        primary: { DEFAULT: "#043732" },
        secondary: "#07443E",
        dark: { DEFAULT: "#032623", secondary: "#032926" },
        light: {
          DEFAULT: "#8EA9A7",
          subtle: "#5B7E7B",
          secondary: "#F7F7F7",
          foreground: "#EFF4F3",
          accent: "#FAFBFB",
          tertiary: "#C9D7D6",
        },
        muted: {
          DEFAULT: "#7A8486",
          secondary: "#323536",
          accent: "#F0F4F5",
          foreground: "#AAB2B3",
          subtle: "#808080",
        },
        border: { DEFAULT: "#DFE5E7", secondary: "#C2CACC" },
        orange: {
          DEFAULT: "#DAA425",
          dark: "#B57F00",
          light: "#FFF8E9",
          secondary: "#FBF0D5",
        },
        error: { DEFAULT: "#D92D20", light: "#FDA29B", secondary: "#FEEAE8" },
        success: "#00A344",
        overlay: "#01070659",
      },
      fontFamily: {
        optima: ["var(--font-optima)"],
        lato: ["var(--font-lato)"],
      },
      fontSize: {
        7: "1.75rem",
      },
      lineHeight: {
        18: "4.5rem",
      },
      spacing: {
        7.5: "1.875rem",
        23.75: "5.9375rem",
        27: "6.75rem",
        30: "7.5rem",
        92: "23rem",
        100: "25rem",
        105: "26.25rem",
        110.5: "27.625rem",
        125: "31.25rem",
        136: "34rem",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
} satisfies Config;

export default config;
