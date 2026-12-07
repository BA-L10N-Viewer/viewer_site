/** @type {import('tailwindcss').Config} */
const primeui = require('tailwindcss-primeui')

export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  darkMode: ['selector', '.p-dark'],
  plugins: [primeui]
}
