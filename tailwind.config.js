// Tailwind v4 loads this via `@config` in src/app/globals.css.
// Brand tokens come from tokens/tailwind.theme.js; fonts are swapped for the
// next/font CSS variables so the self-hosted Outfit and Inter files are used.
const tokens = require('./tokens/tailwind.theme.js');

/** @type {import('tailwindcss').Config} */
module.exports = {
  theme: {
    extend: {
      ...tokens.theme.extend,
      fontFamily: {
        display: ['var(--font-outfit)', 'Inter', 'sans-serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
    },
  },
};
