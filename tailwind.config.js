/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['var(--font-newsreader)', 'Georgia', 'Cambria', 'serif'],
        sans: ['var(--font-jakarta)', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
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
        dashboard: {
          bg: '#FAF7F2',
          accent: '#2D5A43',
          card: '#FFFDF9',
          text: '#1C1917',
          muted: '#57534E',
          live: '#2D5A43',
        },
      },
      boxShadow: {
        editorial: '0 1px 2px rgba(28, 25, 23, 0.04), 0 8px 24px -12px rgba(28, 25, 23, 0.08)',
        'editorial-hover': '0 2px 6px rgba(28, 25, 23, 0.05), 0 14px 32px -12px rgba(28, 25, 23, 0.12)',
      },
    },
  },
  plugins: [],
};
