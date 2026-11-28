/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f4fe",
          100: "#dde7fd",
          200: "#c2d4fb",
          300: "#99bbf8",
          400: "#6898f2",
          500: "#4275ec",
          600: "#2553e1",
          700: "#1d3ec7",
          800: "#1c34a1",
          900: "#1b2f7f",
          950: "#111c4e",
        },
        slate: {
          850: "#172033",
          950: "#0b0f19",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
