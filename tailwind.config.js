/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'light-orange': {
          DEFAULT: '#FFB380',
          '50': '#FFF5ED',
          '100': '#FFE5D4',
          '200': '#FFD4A3',
          '300': '#FFB380',
          '400': '#FF9F5C',
          '500': '#FF8C38',
        },
        cream: {
          DEFAULT: '#F5EBD3',
          '50': '#FFFDF7',
          '100': '#FDF8EC',
          '200': '#F8EFD9',
          '300': '#F2E4C2',
          '400': '#E9D5A8',
          '500': '#DEC48C',
          '600': '#C9AB6E',
          '700': '#A88B52',
          '800': '#86703F',
          '900': '#6B5A35',
          '950': '#3B311C',
        },
        dashboard: {
          bg: '#F8EFD9',
          accent: '#6B5A35',
          card: 'rgba(255, 255, 255, 0.5)',
          'text': '#1c1917',
          muted: '#78716c',
          live: '#A88B52',
        },
        paper: {
          DEFAULT: '#FAF7F2',
          card: '#FFFDF9',
          subtle: '#F2ECE1',
          muted: '#E7E0D4',
          border: '#E2D9C9',
        },
        ink: {
          DEFAULT: '#1C1917',
          secondary: '#57534E',
          muted: '#8A8177',
        },
        terracotta: {
          DEFAULT: '#B4532A',
          hover: '#9A431F',
          soft: '#FBF0EA',
          border: '#E8C4B2',
        },
        forest: {
          DEFAULT: '#2D5A43',
          hover: '#234735',
          soft: '#ECF4EF',
          border: '#BDD6C7',
        },
        slatewater: {
          DEFAULT: '#2B5B6C',
          soft: '#EDF4F6',
          border: '#C1D7DE',
        },
      },
      boxShadow: {
        editorial: '0 1px 2px rgba(28, 25, 23, 0.04), 0 8px 24px -12px rgba(28, 25, 23, 0.08)',
        'editorial-hover': '0 2px 6px rgba(28, 25, 23, 0.05), 0 14px 32px -12px rgba(28, 25, 23, 0.12)',
      },
    },
  },
  plugins: [],
}
