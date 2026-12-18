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
        crema: "#FFFBF4",
        pergamino: "#F6ECDA",
        carmesi: {
          DEFAULT: "#C81E2B",
          dark: "#99121D",
          light: "#E12D39",
        },
        pino: {
          DEFAULT: "#0F6B46",
          dark: "#094A30",
          light: "#168A5B",
        },
        dorado: {
          DEFAULT: "#D49B1A",
          dark: "#9A6B06",
          light: "#F3C85A",
          soft: "#FEF7E2",
        },
      },
    },
  },
  plugins: [],
};

export default config;
