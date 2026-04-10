/**
 * CategoryFilter
 *
 * Row of pill chips: "All" + one per category.
 * Active chip is filled with the category colour + a coloured ring.
 * Clicking the active chip deselects it (returns to All).
 *
 * Props:
 *   categories  – [{ id, name, icon, color }]
 *   selectedId  – active category UUID, or null for All
 *   onSelect    – (id: string | null) => void
 */

import { CATEGORY_COLORS } from '../../constants/categoryColors';

// Ring colours for the active chip, keyed to category name
const RING = {
  Mental:   'ring-blue-500/60',
  Spiritual:'ring-purple-500/60',
  Physical: 'ring-green-500/60',
};

export default function CategoryFilter({ categories, selectedId, onSelect }) {
  return (
    <div role="group" aria-label="Filter by category" className="flex items-center gap-2 flex-wrap">

      {/* All */}
      <button
        onClick={() => onSelect(null)}
        className={`
          px-4 py-1.5 rounded-full border text-xs font-semibold
          transition-all duration-150
          ${selectedId === null
            ? 'bg-slate-700 border-slate-500 text-white ring-2 ring-slate-500/40 ring-offset-1 ring-offset-slate-950'
            : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 hover:bg-slate-800'}
        `}
      >
        All
      </button>

      {/* Per-category */}
      {categories.map((cat) => {
        const c      = CATEGORY_COLORS[cat.name];
        const active = selectedId === cat.id;
        if (!c) return null;

        return (
          <button
            key={cat.id}
            onClick={() => onSelect(active ? null : cat.id)}
            className={`
              flex items-center gap-1.5 px-4 py-1.5 rounded-full border text-xs font-semibold
              transition-all duration-150
              ${active
                ? `${c.bg} ${c.border} ${c.text} ring-2 ${RING[cat.name]} ring-offset-1 ring-offset-slate-950`
                : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white hover:border-slate-500 hover:bg-slate-800'}
            `}
          >
            <span className="text-sm leading-none">{cat.icon ?? c.icon}</span>
            {cat.name}
          </button>
        );
      })}
    </div>
  );
}
