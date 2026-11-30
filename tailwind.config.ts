import type { Config } from 'tailwindcss'

// Design tokens from docs/design-notes.md. Names describe the role, not the hue.
export default {
  content: [],
  theme: {
    extend: {
      colors: {
        sky: '#66B1E0',
        chip: '#B9DDF4',
        ink: '#10243D',
        accent: '#FF7A2F',
        night: '#14233A',
        alert: '#F0285F',
        mint: '#6FF0C8',
      },
      fontFamily: {
        display: ['"Archivo Variable"', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
    },
  },
} satisfies Config
