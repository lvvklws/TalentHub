/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}", // Важно: сканируем все JS/JSX файлы в src
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}