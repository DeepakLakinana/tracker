/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'rgb(var(--bg-surface-rgb) / <alpha-value>)',
        'surface-muted': 'rgb(var(--bg-surface-muted-rgb) / <alpha-value>)',
        border: 'rgb(var(--border-ink-rgb) / <alpha-value>)',
        ink: 'rgb(var(--text-ink-rgb) / <alpha-value>)',
        'ink-soft': 'rgb(var(--text-ink-soft-rgb) / <alpha-value>)',
        'btn-primary': '#2563EB',
        'btn-primary-hover': '#1D4ED8',
        'spidey-red': '#E62429',
        'spidey-red-hover': '#C81E23',
        'spidey-gold': '#FACC15',
        accent: 'var(--text-accent)',
        safe: 'rgb(var(--status-safe-rgb) / <alpha-value>)',
        warn: 'rgb(var(--status-warn-rgb) / <alpha-value>)',
        risk: 'rgb(var(--status-risk-rgb) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        comic: '4px 4px 0px var(--shadow-ink)',
        'comic-sm': '2px 2px 0px var(--shadow-ink)',
        'comic-lg': '6px 6px 0px var(--shadow-ink)',
        'comic-red': '4px 4px 0px #E62429',
        'comic-blue': '4px 4px 0px #2563EB',
      },
    },
  },
  plugins: [],
};
