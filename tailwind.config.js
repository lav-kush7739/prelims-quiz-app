/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        brand: '#635bff',
        canvas: '#f4f6fb',
      },
      boxShadow: {
        card: '0 12px 35px rgba(23, 32, 51, 0.08)',
      },
    },
  },
  plugins: [],
}
