import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    // Strict palette: only the Zensia brand colours are available.
    colors: {
      transparent: "transparent",
      white: "#FFFFFF",
      offwhite: "#F7F6F3",
      ink: "#070909",
      teal: { DEFAULT: "#03A594", deep: "#076164", mist: "#ACD8D5" },
      slate: { 500: "#5F6161", 400: "#A0A1A0" },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        script: ["var(--font-script)", "cursive"],
      },
    },
  },
  plugins: [],
};
export default config;
