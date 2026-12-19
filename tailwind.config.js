/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', '"Georgia"', 'serif'],
        sans: ['"Nunito"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        page: 'var(--bg-page)',
        cream: 'var(--bg-cream)',
        butter: 'var(--bg-butter)',
        beige: 'var(--bg-beige)',
        sand: 'var(--bg-sand)',
        inputyellow: 'var(--bg-yellow-input)',
        wedding: 'var(--pot-wedding)',
        weddingsoft: 'var(--pot-wedding-soft)',
        weddingdeep: 'var(--pot-wedding-deep)',
        saver1: 'var(--saver1)',
        saver1soft: 'var(--saver1-soft)',
        saver1deep: 'var(--saver1-deep)',
        saver2: 'var(--saver2)',
        saver2soft: 'var(--saver2-soft)',
        saver2deep: 'var(--saver2-deep)',
        ink: 'var(--ink)',
        muted: 'var(--ink-muted)',
        line: 'var(--border-soft)',
      },
      boxShadow: {
        soft: '0 6px 24px -10px rgba(84, 66, 48, 0.14)',
        card: '0 2px 12px -4px rgba(84, 66, 48, 0.08)',
      },
      borderRadius: {
        card: '20px',
      },
    },
  },
  plugins: [],
};
