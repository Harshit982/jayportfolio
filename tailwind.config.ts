import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    // Dark navy theme with a mint-teal accent.
    colors: {
      transparent: "transparent",
      white: "#FFFFFF",
      offwhite: "#0A0F1E",   // page background (deep navy)
      surface: "#0F1729",    // cards, panels, inputs
      ink: "#F4F7FB",       // main text
      teal: { DEFAULT: "#2DD4BF", deep: "#14B8A6", mist: "#1B2A42" },
      slate: { 500: "#98A5BA", 400: "#667791" },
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
