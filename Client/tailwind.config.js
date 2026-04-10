/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Surface scale used throughout the app
        surface: {
          950: '#020617',  // page background
          900: '#0f172a',  // card background
          800: '#1e293b',  // input / elevated surface
          700: '#334155',  // border / divider
        },
      },
      boxShadow: {
        'card':        '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'card-hover':  '0 8px 24px rgba(0,0,0,0.4), 0 2px 8px rgba(0,0,0,0.2)',
        'blue-glow':   '0 0 20px rgba(59,130,246,0.15)',
        'purple-glow': '0 0 20px rgba(168,85,247,0.15)',
        'green-glow':  '0 0 20px rgba(34,197,94,0.15)',
      },
      backgroundImage: {
        'dot-pattern': "radial-gradient(circle, #334155 1px, transparent 1px)",
      },
      backgroundSize: {
        'dot-sm': '24px 24px',
      },
      animation: {
        'fade-in':    'fadeIn 0.3s ease-out both',
        'slide-up':   'slideUp 0.35s cubic-bezier(0.16,1,0.3,1) both',
        'slide-up-sm':'slideUpSm 0.25s cubic-bezier(0.16,1,0.3,1) both',
        'progress':   'progressFill 0.8s cubic-bezier(0.16,1,0.3,1) both',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4,0,0.6,1) infinite',
        'bounce-in':  'bounceIn 0.4s cubic-bezier(0.34,1.56,0.64,1) both',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0' },
          to:   { opacity: '1' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(24px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        slideUpSm: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        progressFill: {
          from: { width: '0%' },
        },
        bounceIn: {
          from: { opacity: '0', transform: 'scale(0.8)' },
          to:   { opacity: '1', transform: 'scale(1)' },
        },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.34,1.56,0.64,1)',
      },
    },
  },
  plugins: [],

  // Safelist prevents Tailwind from purging dynamically-built class strings
  safelist: [
    // ── Blue (Mental) ─────────────────────────────────────
    { pattern: /^(from|to|bg|text|border|ring|shadow)-blue-(4|5|6|7)00/ },
    'from-blue-500', 'to-blue-700',
    'bg-blue-500/10', 'bg-blue-500/15',
    'text-blue-400',
    'border-blue-500/25', 'border-blue-500/50',
    'hover:border-blue-500/50', 'hover:bg-blue-500/15',
    'shadow-blue-500/10',
    'ring-blue-500/60', 'ring-blue-500/50',

    // ── Purple (Spiritual) ────────────────────────────────
    { pattern: /^(from|to|bg|text|border|ring|shadow)-purple-(4|5|6|7)00/ },
    { pattern: /^(from|to|bg|text|border|ring|shadow)-violet-(4|5|6|7)00/ },
    'from-purple-500', 'to-violet-700',
    'bg-purple-500/10', 'bg-purple-500/15',
    'text-purple-400',
    'border-purple-500/25', 'border-purple-500/50',
    'hover:border-purple-500/50', 'hover:bg-purple-500/15',
    'shadow-purple-500/10',
    'ring-purple-500/60', 'ring-purple-500/50',

    // ── Green (Physical) ──────────────────────────────────
    { pattern: /^(from|to|bg|text|border|ring|shadow)-green-(4|5|6|7)00/ },
    { pattern: /^(from|to|bg|text|border|ring|shadow)-emerald-(4|5|6|7)00/ },
    'from-green-500', 'to-emerald-600',
    'bg-green-500/10', 'bg-green-500/15',
    'text-green-400',
    'border-green-500/25', 'border-green-500/50',
    'hover:border-green-500/50', 'hover:bg-green-500/15',
    'shadow-green-500/10',
    'ring-green-500/60', 'ring-green-500/50',

    // ── Track fills ───────────────────────────────────────
    'bg-blue-500', 'bg-purple-500', 'bg-green-500',
  ],
};
