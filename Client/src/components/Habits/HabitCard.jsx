/**
 * HabitCard
 *
 * Props:
 *   habit            — { id, name, description, icon, unit, defaultDuration, userId }
 *   log              — { completed, duration, quantity, notes } | null
 *   colors           — { gFrom, gTo, bg, text, border, track }
 *   onToggleComplete — () => void   (fires immediately on circle click)
 *   onLogClick       — () => void   (opens the detail modal)
 *   onDelete         — () => void   (optional — only shown for custom habits)
 */
export default function HabitCard({ habit, log, colors, onToggleComplete, onLogClick, onDelete }) {
  const done = !!log?.completed;

  // Format the logged value for display
  const loggedValue = (() => {
    if (!log) return null;
    if (log.duration) return `${log.duration} ${habit.unit === 'minutes' ? 'min' : habit.unit}`;
    if (log.quantity)  return `${log.quantity} ${habit.unit}`;
    return null;
  })();

  return (
    <div
      className={`
        group relative card p-4 border transition-all duration-200
        ${done
          ? `${colors.border} ${colors.bg}`
          : 'border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
        }
      `}
    >
      {/* Top row: icon + name + completion toggle */}
      <div className="flex items-start gap-3">
        {/* Habit icon */}
        <div
          className={`
            w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0
            transition-all duration-200
            ${done
              ? `bg-gradient-to-br ${colors.gFrom} ${colors.gTo} shadow-md`
              : 'bg-slate-800 group-hover:bg-slate-700'
            }
          `}
        >
          {habit.icon}
        </div>

        {/* Name + logged value */}
        <div className="flex-1 min-w-0 pt-0.5">
          <h4 className={`text-sm font-semibold leading-snug truncate transition-colors ${done ? 'text-white' : 'text-slate-200'}`}>
            {habit.name}
          </h4>
          {loggedValue ? (
            <p className={`text-xs font-medium mt-0.5 ${colors.text}`}>{loggedValue}</p>
          ) : (
            <p className="text-xs text-slate-600 mt-0.5">{habit.unit}</p>
          )}
        </div>

        {/* Completion toggle */}
        <button
          onClick={onToggleComplete}
          aria-label={done ? 'Mark incomplete' : 'Mark complete'}
          className={`
            flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center
            transition-all duration-200 hover:scale-110 active:scale-95
            ${done
              ? `bg-gradient-to-br ${colors.gFrom} ${colors.gTo} border-transparent text-white shadow-sm`
              : 'border-slate-600 hover:border-slate-400 text-transparent'
            }
          `}
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 12 12" fill="none">
            <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>

      {/* Description (collapsed to 2 lines) */}
      <p className="text-xs text-slate-500 mt-2.5 leading-relaxed line-clamp-2">
        {habit.description}
      </p>

      {/* Notes snippet */}
      {log?.notes && (
        <div className="mt-2.5 px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700/50">
          <p className="text-xs text-slate-400 italic line-clamp-2">"{log.notes}"</p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-800/60">
        {/* Status badge */}
        {done ? (
          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${colors.bg} ${colors.text}`}>
            <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Done
          </span>
        ) : (
          <span className="text-xs text-slate-600 font-medium">Not logged</span>
        )}

        <div className="flex items-center gap-2">
          {/* Delete — custom habits only, shown on card hover */}
          {onDelete && (
            <button
              onClick={onDelete}
              title="Delete habit"
              className="
                opacity-0 group-hover:opacity-100
                w-6 h-6 rounded-full flex items-center justify-center
                text-[10px] text-slate-600 hover:text-rose-400
                hover:bg-rose-500/10 transition-all duration-150
              "
            >
              ✕
            </button>
          )}

          {/* Log / Edit button */}
          <button
            onClick={onLogClick}
            className={`
              text-xs px-3 py-1.5 rounded-lg font-medium transition-all duration-150
              ${done
                ? `${colors.bg} ${colors.text} hover:opacity-80`
                : 'bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700'
              }
            `}
          >
            {log ? 'Edit log' : 'Log it'}
          </button>
        </div>
      </div>
    </div>
  );
}
