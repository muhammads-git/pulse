import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#101923",
          900: "#17232f",
          800: "#243444",
        },
        canvas: "#f6f8fa",
        line: "#e5e9ed",
        muted: "#6d7885",
        accent: {
          50: "#edf7f6",
          100: "#d8eeec",
          500: "#338d86",
          600: "#26756f",
          700: "#205f5a",
        },
      },
      boxShadow: {
        panel: "0 1px 2px rgb(16 25 35 / 4%), 0 8px 24px rgb(16 25 35 / 3%)",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
