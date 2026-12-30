import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: "#FAF8F3",
        royal: {
          DEFAULT: "#173B5B",
          dark: "#0F2840",
          light: "#23527C",
        },
        gold: {
          DEFAULT: "#C9A66B",
          dark: "#A9864C",
          light: "#E4D1AE",
        },
        powder: "#DCE6EB",
        beige: "#E9E1D8",
        ink: {
          DEFAULT: "#1D242B",
          muted: "#5C6670",
          subtle: "#7D858D",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "Cambria", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        editorial: "0 18px 50px -24px rgba(23, 59, 91, 0.14)",
        card: "0 8px 28px -14px rgba(23, 59, 91, 0.10)",
      },
      borderRadius: {
        editorial: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
