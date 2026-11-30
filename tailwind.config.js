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
        cream: {
          DEFAULT: '#EAD4AD',
          '50': '#FFFDF7',
          '100': '#F6E7C8',
          '200': '#EAD4AD',
          '300': '#DBC092',
          '400': '#BEA276',
          '500': '#967E58',
          surface: 'rgba(33, 28, 21, 0.78)',
          'surface-hover': 'rgba(46, 39, 29, 0.85)',
          nav: 'rgba(24, 21, 16, 0.82)',
        },
        'light-orange': {
          DEFAULT: '#FFB380',
          '50': '#FFF5ED',
          '100': '#FFE5D4',
          '200': '#FFD4A3',
          '300': '#FFB380',
          '400': '#FF9F5C',
          '500': '#FF8C38',
        },
        dashboard: {
          bg: '#020617',
          accent: '#DBC092',
          card: 'rgba(33, 28, 21, 0.78)',
          'text': '#F6E7C8',
          muted: '#BEA276',
          live: '#DBC092',
        },
      },
    },
  },
  plugins: [],
}
