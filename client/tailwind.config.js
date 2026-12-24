/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        surface: {
          DEFAULT: 'var(--surface)',
          main: 'var(--surface-main)',
          sidebar: 'var(--surface-sidebar)',
          content: 'var(--surface-content)',
          secondary: 'var(--surface-secondary)',
          elevated: 'var(--surface-elevated)',
          tertiary: 'var(--surface-tertiary)',
          hover: 'var(--surface-hover)',
        },
        border: {
          DEFAULT: 'var(--border)',
          strong: 'var(--border-strong)',
        },
        ink: {
          DEFAULT: 'var(--ink)',
          secondary: 'var(--ink-secondary)',
          muted: 'var(--ink-muted)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          ink: 'var(--accent-ink)',
          subtle: 'var(--accent-subtle)',
          border: 'var(--accent-border)',
        },
        'nav-active': {
          DEFAULT: 'var(--nav-active-bg)',
          text: 'var(--nav-active-text)',
          border: 'var(--nav-active-border)',
        },
        success: {
          DEFAULT: 'var(--success)',
          subtle: 'var(--success-subtle)',
          border: 'var(--success-border)',
          ink: 'var(--success-ink)',
        },
        warning: {
          DEFAULT: 'var(--warning)',
          subtle: 'var(--warning-subtle)',
          border: 'var(--warning-border)',
          ink: 'var(--warning-ink)',
        },
        error: {
          DEFAULT: 'var(--error)',
          subtle: 'var(--error-subtle)',
          border: 'var(--error-border)',
          ink: 'var(--error-ink)',
        },
        gold: 'var(--gold)',
      },
    },
  },
  plugins: [],
};
