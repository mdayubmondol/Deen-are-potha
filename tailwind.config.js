// Theme-aware colour tokens: each maps to a CSS variable set in src/styles/globals.css for
// light (:root) and dark (.dark). Use them instead of fixed greys so pages work in both modes:
//   bg-canvas (page) · bg-canvas-2 · bg-surface (cards) · bg-surface-2 · text-ink (headings) · text-ink-2
//   text-body · text-muted · text-subtle · text-faint · border-line/10 (hairlines; also bg-line/5 tints)
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
const config = {
  content: ['./src/**/*.{js,jsx}', './app/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: '1rem', sm: '1.5rem', lg: '2rem' },
    },
    extend: {
      screens: { '3xl': '1920px' },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(24px)' }, to: { opacity: '1', transform: 'none' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-14px)' } },
        'spin-slow': { to: { transform: 'rotate(360deg)' } },
        shimmer: { from: { backgroundPosition: '200% 0' }, to: { backgroundPosition: '-200% 0' } },
        typing: { '0%,80%,100%': { opacity: '0.25' }, '40%': { opacity: '1' } },
        'page-in': { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'none' } },
        'scale-in': { from: { opacity: '0', transform: 'scale(0.96)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        'fade-up': 'fade-up 0.7s cubic-bezier(0.22,1,0.36,1) both',
        float: 'float 7s ease-in-out infinite',
        'spin-slow': 'spin-slow 60s linear infinite',
        shimmer: 'shimmer 6s linear infinite',
        typing: 'typing 1.2s ease-in-out infinite',
        'page-in': 'page-in 0.45s cubic-bezier(0.22,1,0.36,1) both',
        'scale-in': 'scale-in 0.35s cubic-bezier(0.22,1,0.36,1) both',
      },
      fontFamily: {
        bangla: ['var(--font-bangla)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        arabic: ['var(--font-arabic)', 'serif'],
      },
      colors: {
        canvas: { DEFAULT: token('canvas'), 2: token('canvas-2') },
        surface: { DEFAULT: token('surface'), 2: token('surface-2') },
        ink: { DEFAULT: token('ink'), 2: token('ink-2') },
        body: token('body'),
        muted: token('muted'),
        subtle: token('subtle'),
        faint: token('faint'),
        line: token('line'),
        // Brand green from the "দীন এর পথে" logo (#008C2F). `primary` (dashboard) uses the same scale.
        brand: {
          50: '#ebf8ef',
          100: '#d3efdb',
          200: '#a8dfb8',
          300: '#6fc98e',
          400: '#38b264',
          500: '#12a046',
          600: '#008c2f',
          700: '#007327',
          800: '#005b1f',
          900: '#064a1b',
        },
        primary: {
          50: '#ebf8ef',
          100: '#d3efdb',
          300: '#6fc98e',
          400: '#38b264',
          500: '#12a046',
          600: '#008c2f',
          700: '#007327',
        },
        // Light "leaf" green used for buttons/highlights in the app (share bars, active prayer)
        leaf: { DEFAULT: '#62c33a', light: '#8fd85f' },
      },
    },
  },
  plugins: [],
};

export default config;
