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
          bg: '#020617',
          accent: '#E9D5A8',
          card: 'rgba(15, 23, 42, 0.5)',
          'text': '#f8fafc',
          muted: '#94a3b8',
          live: '#E9D5A8',
        },
      },
    },
  },
  plugins: [],
}
