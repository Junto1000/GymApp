/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#00aa00',
        secondary: '#ff6600',
        accent: '#44aaff',
        danger: '#ff4444',
      }
    },
  },
  plugins: [],
}
