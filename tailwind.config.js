/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  // Pain colours are picked by level at runtime.
  safelist: [1, 2, 3, 4, 5].map((l) => `bg-pain-${l}`),
  theme: {
    extend: {
      colors: {
        // Patient mode: warm, calm neutrals
        paper: '#F6F4EF',
        // Doctor mode: cool clinical tones
        clinic: { DEFAULT: '#EEF3F6', ink: '#16324F', accent: '#1F5E99', line: '#D3DEE7' },
        ink: { DEFAULT: '#1C2422', soft: '#5F6B69' },
        line: '#DCE1DF',
        teal: { DEFAULT: '#0F5E59', light: '#E2EEEC', dark: '#0A4440' },
        alert: '#C8423B',
        pain: { 1: '#6BAF8D', 2: '#A9C46C', 3: '#E3B23C', 4: '#DD8143', 5: '#C8423B' },
      },
      fontFamily: {
        sans: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,22,.06), 0 2px 8px rgba(16,24,22,.05)',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        fadeIn: 'fadeIn 260ms ease-out both',
      },
    },
  },
  plugins: [],
}
