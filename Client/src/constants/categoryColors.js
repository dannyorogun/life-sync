/**
 * Single source of truth for per-category colour tokens.
 *
 *  Mental   → Blue
 *  Spiritual → Purple
 *  Physical  → Green
 *
 * Every component imports from here so a colour change means one edit.
 */

export const CATEGORY_COLORS = {
  Mental: {
    // Gradient classes
    gFrom:  'from-blue-500',
    gTo:    'to-blue-700',
    // Background tint
    bg:     'bg-blue-500/10',
    bgHover:'hover:bg-blue-500/15',
    // Text
    text:   'text-blue-400',
    // Border
    border: 'border-blue-500/25',
    borderHover: 'hover:border-blue-500/50',
    // Progress pip / track
    track:  'bg-blue-500',
    // Shadow (for hover glow)
    shadow: 'hover:shadow-blue-500/10',
    // Hex for SVG / inline styles
    hex:    '#3b82f6',
    hexDark:'#1d4ed8',
    // Description
    description: 'Sharpen your mind through reading, learning, and focused thinking.',
    icon: '🧠',
  },

  Spiritual: {
    gFrom:  'from-purple-500',
    gTo:    'to-violet-700',
    bg:     'bg-purple-500/10',
    bgHover:'hover:bg-purple-500/15',
    text:   'text-purple-400',
    border: 'border-purple-500/25',
    borderHover: 'hover:border-purple-500/50',
    track:  'bg-purple-500',
    shadow: 'hover:shadow-purple-500/10',
    hex:    '#a855f7',
    hexDark:'#7c3aed',
    description: 'Nurture your soul through prayer, reflection, and connection with nature.',
    icon: '✨',
  },

  Physical: {
    gFrom:  'from-green-500',
    gTo:    'to-emerald-600',
    bg:     'bg-green-500/10',
    bgHover:'hover:bg-green-500/15',
    text:   'text-green-400',
    border: 'border-green-500/25',
    borderHover: 'hover:border-green-500/50',
    track:  'bg-green-500',
    shadow: 'hover:shadow-green-500/10',
    hex:    '#22c55e',
    hexDark:'#15803d',
    description: 'Build a strong body through exercise, nutrition, and recovery.',
    icon: '💪',
  },
};

/** Ordered for consistent display */
export const CATEGORY_ORDER = ['Mental', 'Spiritual', 'Physical'];
