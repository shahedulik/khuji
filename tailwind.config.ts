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
        brand: {
          50: "#E8F0E0",
          100: "#DDE9D3",
          500: "#1B4B40",
          600: "#103830",
          700: "#0D3028",
          800: "#0A2822",
          900: "#07231E",
        },
        cream: "#F8F8F0",
        pine: "#103830",
        sage: "#E8F0E0",
        lime: "#D0E870",
      },
    },
  },
  plugins: [],
};

export default config;
