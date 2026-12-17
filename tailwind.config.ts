import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    // Dark theme taken from the hero: near-black page, silver text, soft periwinkle accent.
    colors: {
      transparent: "transparent",
      white: "#FFFFFF",
      offwhite: "#050506",   // page background
      surface: "#111113",    // cards, panels, inputs
      ink: "#E9EBF0",       // main text
      teal: { DEFAULT: "#9DB1F3", deep: "#6F87DB", mist: "#2A2C33" },
      slate: { 500: "#A7ABB5", 400: "#7B7F8A" },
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
