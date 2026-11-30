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
        navy: {
          DEFAULT: '#1E3A5F',
          '500': '#4A6A93',
          '700': '#2E5584',
          '800': '#25466F',
          '900': '#1E3A5F',
          '950': '#14273F',
        },
        dashboard: {
          bg: '#F8EFD9',
          accent: '#1E3A5F',
          card: 'rgba(255, 255, 255, 0.5)',
          'text': '#1E3A5F',
          muted: '#78716c',
          live: '#A88B52',
        },
      },
    },
  },
  plugins: [],
}
