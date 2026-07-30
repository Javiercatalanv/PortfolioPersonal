import type { Config } from 'tailwindcss';

/**
 * Tokens follow Apple's semantic colour system: a canvas, layered surfaces, a
 * three-step label hierarchy, and one system accent per theme. Values live as
 * CSS variables in globals.css so light and dark are tuned independently rather
 * than inverted.
 *
 * The type scale encodes Apple's rule that tracking and leading are
 * size-specific: large sizes get negative tracking and tight leading, body text
 * sits near zero tracking with comfortable leading, small labels get positive
 * tracking. There is deliberately no global letter-spacing value.
 */
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        raised: 'rgb(var(--raised) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        'ink-secondary': 'rgb(var(--ink-secondary) / <alpha-value>)',
        'ink-tertiary': 'rgb(var(--ink-tertiary) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'accent-pressed': 'rgb(var(--accent-pressed) / <alpha-value>)',
        'on-accent': 'rgb(var(--on-accent) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        'on-danger': 'rgb(var(--on-danger) / <alpha-value>)',
        success: 'rgb(var(--success) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['var(--font-system)'],
        mono: ['var(--font-mono)'],
      },
      fontSize: {
        // [size, { lineHeight, letterSpacing }] — paired, never independent.
        caption: ['0.75rem', { lineHeight: '1.35', letterSpacing: '0.01em' }],
        footnote: ['0.8125rem', { lineHeight: '1.45', letterSpacing: '0.005em' }],
        subhead: ['0.9375rem', { lineHeight: '1.5', letterSpacing: '0' }],
        body: ['1.0625rem', { lineHeight: '1.55', letterSpacing: '0' }],
        callout: ['1.1875rem', { lineHeight: '1.5', letterSpacing: '-0.005em' }],
        title3: ['1.375rem', { lineHeight: '1.35', letterSpacing: '-0.01em' }],
        title2: ['1.75rem', { lineHeight: '1.25', letterSpacing: '-0.015em' }],
        title1: ['2.125rem', { lineHeight: '1.18', letterSpacing: '-0.02em' }],
        large: ['2.75rem', { lineHeight: '1.1', letterSpacing: '-0.025em' }],
        display: ['3.75rem', { lineHeight: '1.04', letterSpacing: '-0.032em' }],
        hero: ['5rem', { lineHeight: '0.98', letterSpacing: '-0.038em' }],
      },
      borderRadius: {
        // Generous radii read closer to Apple's continuous corners.
        sm: '10px',
        md: '14px',
        lg: '20px',
        xl: '28px',
        capsule: '999px',
      },
      maxWidth: {
        prose: '68ch',
        shell: '76rem',
      },
      spacing: {
        // Safe-area aware insets for floating chrome.
        'safe-b': 'max(1rem, env(safe-area-inset-bottom))',
        'safe-r': 'max(1rem, env(safe-area-inset-right))',
      },
      boxShadow: {
        // Bigger surfaces read as thicker: deeper shadow, stronger blur.
        chip: '0 1px 2px rgb(0 0 0 / 0.12)',
        raised: '0 4px 16px -4px rgb(0 0 0 / 0.22)',
        sheet: '0 -8px 48px -12px rgb(0 0 0 / 0.45)',
        dialog: '0 24px 64px -16px rgb(0 0 0 / 0.5)',
      },
      zIndex: {
        header: '30',
        toolbar: '40',
        scrim: '80',
        sheet: '90',
        toast: '100',
      },
      transitionTimingFunction: {
        // Only for non-gesture state changes. Gestures use springs.
        'apple-out': 'cubic-bezier(0.32, 0.72, 0, 1)',
        'apple-in': 'cubic-bezier(1, 0, 0.68, 0.28)',
      },
    },
  },
  plugins: [],
};

export default config;
