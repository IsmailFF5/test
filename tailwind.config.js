/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#F8F5EE',
        ink: '#1B1F1E',
        teal: { DEFAULT: '#0F5E59', light: '#DCEDEA', dark: '#0A4440' },
        pain: { 1: '#3BA55C', 2: '#9BC53D', 3: '#F2B134', 4: '#EF7B2D', 5: '#D7263D' },
        sun: '#F5B700',
        night: '#2E3A87',
      },
      fontFamily: {
        sans: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        pulseZone: { '0%,100%': { opacity: '0.55' }, '50%': { opacity: '1' } },
        pop: { '0%': { transform: 'scale(0.8)' }, '60%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)' } },
        fadeUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
      },
      animation: {
        pulseZone: 'pulseZone 1.2s ease-in-out infinite',
        pop: 'pop 280ms ease-out',
        fadeUp: 'fadeUp 320ms ease-out both',
      },
    },
  },
  plugins: [],
}
