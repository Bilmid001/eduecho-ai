/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#0B192C",
          800: "#13294B",
          700: "#1E3E62"
        },
        brandPurple: "#5B21B6",
        softCyan: "#06B6D4"
      },
      fontFamily: {
        sans: ["'Atkinson Hyperlegible'", "Inter", "system-ui", "sans-serif"]
      }
    },
  },
  plugins: [],
}
