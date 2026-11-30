import type { Config } from 'tailwindcss'

// Tokens mirror the Orbit design canvas 1:1 (bg-surface, text-ink-muted, rounded-card, shadow-card…).
export default <Partial<Config>>{
  darkMode: 'class',
  content: [
    './components/**/*.{vue,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './app.vue',
    './error.vue',
  ],
  theme: {
    extend: {
      colors: {
        canvas: { from: 'var(--canvas-from)', to: 'var(--canvas-to)' },
        surface: { DEFAULT: 'var(--surface)', 2: 'var(--surface-2)' },
        line: 'var(--line)',
        ink: { DEFAULT: 'var(--ink)', muted: 'var(--ink-muted)' },
        accent: {
          DEFAULT: '#FF5A1F',
          hover: 'var(--accent-hover)',
          ink: 'var(--accent-ink)',
          on: '#141416',
          tint: 'var(--accent-tint)',
        },
        swatch: { graphite: '#3A3B3F', sand: '#D8C7A8', ocean: '#2F5D7C', sage: '#8FA58A', coral: '#E8735F' },
      },
      fontFamily: { sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'] },
      fontSize: {
        display: ['48px', { lineHeight: '56px', letterSpacing: '-0.03em', fontWeight: '700' }],
        h2: ['32px', { lineHeight: '40px', letterSpacing: '-0.02em', fontWeight: '700' }],
        h3: ['24px', { lineHeight: '32px', fontWeight: '700' }],
        title: ['18px', { lineHeight: '26px', fontWeight: '600' }],
        body: ['16px', '24px'],
        'body-sm': ['14px', '20px'],
        label: ['13px', { lineHeight: '16px', letterSpacing: '0.08em', fontWeight: '600' }],
        caption: ['12px', '16px'],
      },
      borderRadius: { chip: '12px', btn: '16px', sheet: '24px', card: '24px' },
      boxShadow: {
        sm: 'var(--shadow-sm)',
        card: 'var(--shadow-card)',
        sheet: '0 -8px 32px rgb(0 0 0 / .12)',
        toast: '0 12px 32px rgb(0 0 0 / .25)',
      },
    },
  },
}
