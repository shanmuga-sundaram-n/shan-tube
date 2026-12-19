const c = (name) => `rgb(var(--${name}) / <alpha-value>)`;

// Every value resolves to a CSS variable defined in src/index.css so the whole
// theme can be swapped by editing tokens only.
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: c('bg'),
        surface: c('surface'),
        raised: c('raised'),
        line: c('border'),
        strong: c('border-strong'),
        ink: c('text'),
        muted: c('text-2'),
        accent: c('accent'),
        success: c('success'),
        notice: c('notice'),
        theater: c('theater-bg'),
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        serif: ['var(--font-serif)'],
        mono: ['var(--font-mono)'],
      },
      borderRadius: { card: 'var(--radius-card)', control: 'var(--radius-control)' },
      borderColor: { DEFAULT: c('border') },
      spacing: { page: 'var(--space-page)', gap: 'var(--space-gap)' },
      maxWidth: { content: 'var(--max-content)', theater: 'var(--max-theater)' },
      transitionDuration: { fast: 'var(--motion-fast)' },
      transitionTimingFunction: { DEFAULT: 'var(--ease)' },
      boxShadow: {
        soft: '0 6px 20px -6px rgb(var(--shadow) / var(--shadow-alpha))',
      },
    },
  },
  plugins: [],
};
