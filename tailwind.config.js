/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#202337',
        brand: '#E5A93C',
        canvas: '#171A2C',
        surface: '#252938',
        muted: '#9CA3AF',
        line: '#34384A',
        interactive: '#454A60',
      },
      boxShadow: {
        card: '0 12px 35px rgba(23, 32, 51, 0.08)',
      },
    },
  },
  plugins: [],
}
