/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          black: "#09090b",
          surface: "#121216",
          card: "#18181d",
          border: "#27272a",
          orange: "#f97316",
          orangeHover: "#ea580c",
          white: "#fafafa",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
