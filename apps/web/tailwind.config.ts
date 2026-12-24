import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#07090d",
          900: "#0c1018",
          800: "#141a26",
          700: "#1c2433",
        },
        mist: "#d7e2f2",
        violet: "#8b7cff",
        ice: "#7ec8e3",
        mint: "#7ddec4",
      },
      boxShadow: {
        glass: "0 10px 40px rgba(0,0,0,0.28)",
      },
    },
  },
  plugins: [],
};

export default config;
