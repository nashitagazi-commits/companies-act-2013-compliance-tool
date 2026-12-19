/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#e8eef7',
          100: '#c5d5eb',
          500: '#1B4F8A',
          600: '#164270',
          700: '#113460',
          800: '#0d2850',
          900: '#081c38',
        }
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        display: ['DM Serif Display', 'serif'],
      }
    }
  },
  plugins: []
}