import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/modules/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: "#F8F8F0",
          50: "#FCFCF7",
          100: "#F8F8F0",
          200: "#F0F0E4",
          300: "#E4E4D4",
        },
        pine: "#103830",
        sage: "#E8F0E0",
        lime: "#D0E870",
        moss: "#68756D",
        mist: "#DFE4DA",
        brand: {
          50: "#ecfdf5",
          100: "#d1fae5",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
          900: "#064e3b",
        },
      },
    },
  },
  plugins: [],
};

export default config;
