/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./src/data/*.json"
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'serif'],
        sans: ['"Be Vietnam Pro"', 'sans-serif'],
      },
      colors: {
        forest: '#1B382B',
        forestDark: '#12261d',
        gold: '#C59D5F',
        goldLight: '#e4caa0',
        cream: '#FCFBF7',
        porcelain: '#FAFAFC',
        peach: '#FFD6E0',
        lavender: '#E2D1F9',
        mint: '#D4F5E9',
        charcoal: '#222222',
        plumGray: '#666666',
        roseQuartz: '#E87A90',
        softLilac: '#9B7EDE',
      },
      zIndex: {
        '60': '60',
      },
      boxShadow: {
        xs: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
