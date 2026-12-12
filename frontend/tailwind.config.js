/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eef6ff', 100: '#d9eaff', 500: '#2f6fed', 600: '#1f5bd6', 700: '#1a4ab0',
        },
      },
    },
  },
  plugins: [],
}
