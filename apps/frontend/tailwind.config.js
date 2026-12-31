/** @type {import('tailwindcss').Config} */
const rgb = (v) => `rgb(var(${v}) / <alpha-value>)`;

module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Theme tokens, backed by CSS variables in globals.css (light + dark)
        ink: rgb('--ink'),
        surface: rgb('--surface'),
        surface2: rgb('--surface-2'),
        line: rgb('--line'),
        fg: rgb('--fg'),
        fgMuted: rgb('--fg-muted'),
        accent: rgb('--accent'),
        accentFg: rgb('--accent-fg'),
        onAccent: rgb('--on-accent'),
        danger: rgb('--danger'),
        success: rgb('--success'),
        warning: rgb('--warning'),
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'ui-monospace', 'monospace'],
      },
      zIndex: {
        canvas: '0',
        content: '10',
        grain: '40',
        nav: '50',
      },
    },
  },
  plugins: [],
}
