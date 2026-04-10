/**
 * CreateHabitModal
 *
 * Props:
 *   categoryId   — UUID of the category to create the habit in
 *   categoryName — display name (Mental / Spiritual / Physical)
 *   colors       — CATEGORY_COLORS entry
 *   onClose      — () => void
 *   onSave       — (habitData) => Promise<void>
 */

import { useState } from 'react';

const COMMON_UNITS = ['minutes', 'hours', 'count', 'glasses', 'calories', 'pages', 'km'];

const DEFAULT_ICONS = {
  Mental:    ['📚', '💡', '🧠', '✍️', '🎯', '🖊️', '🧩', '🔬', '📝', '🗺️'],
  Spiritual: ['🙏', '🧘', '🌿', '🌟', '🌅', '💫', '🕯️', '☮️', '🌸', '🦋'],
  Physical:  ['🏋️', '🏃', '💧', '🥗', '😴', '🤸', '🚴', '🏊', '⚽', '🧘'],
};

export default function CreateHabitModal({ categoryId, categoryName, colors, onClose, onSave }) {
  const [name,            setName]            = useState('');
  const [icon,            setIcon]            = useState('');
  const [unit,            setUnit]            = useState('minutes');
  const [customUnit,      setCustomUnit]      = useState('');
  const [defaultDuration, setDefaultDuration] = useState(30);
  const [saving,          setSaving]          = useState(false);
  const [error,           setError]           = useState('');

  const icons = DEFAULT_ICONS[categoryName] ?? DEFAULT_ICONS.Mental;
  const effectiveUnit = unit === '__custom__' ? customUnit.trim() : unit;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) { setError('Name is required.'); return; }
    if (unit === '__custom__' && !customUnit.trim()) { setError('Enter a custom unit.'); return; }

    setSaving(true);
    try {
      await onSave({
        name:            name.trim(),
        categoryId,
        icon:            icon || icons[0],
        unit:            effectiveUnit,
        defaultDuration: Number(defaultDuration) || 30,
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create habit.');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-md bg-surface-900 border border-slate-700 rounded-2xl shadow-2xl animate-slide-up">

        {/* Header */}
        <div className={`flex items-center justify-between px-5 py-4 border-b border-slate-800`}>
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-sm bg-gradient-to-br ${colors.gFrom} ${colors.gTo}`}>
              ✦
            </div>
            <h2 className="text-base font-semibold text-white">New {categoryName} Habit</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 flex items-center justify-center text-sm transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-4 space-y-4">

          {/* Name */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Habit name *</label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Cold shower, Gratitude list…"
              maxLength={100}
              className="w-full h-10 px-3 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-slate-500 transition-colors"
            />
          </div>

          {/* Icon picker */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Icon</label>
            <div className="flex flex-wrap gap-2">
              {icons.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => setIcon(em)}
                  className={`
                    w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all
                    ${icon === em
                      ? `ring-2 ${colors.ring ?? 'ring-blue-500'} bg-slate-700`
                      : 'bg-slate-800 hover:bg-slate-700'
                    }
                  `}
                >
                  {em}
                </button>
              ))}
              {/* Custom emoji input */}
              <input
                type="text"
                value={icon && !icons.includes(icon) ? icon : ''}
                onChange={(e) => setIcon(e.target.value.trim().slice(0, 2))}
                placeholder="?"
                className={`
                  w-9 h-9 rounded-xl text-lg text-center bg-slate-800 border
                  text-white focus:outline-none transition-colors
                  ${icon && !icons.includes(icon) ? `border-blue-500 ring-2 ring-blue-500/40` : 'border-slate-700 hover:border-slate-600'}
                `}
                title="Or type your own emoji"
              />
            </div>
          </div>

          {/* Unit + default amount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Unit</label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-slate-500 transition-colors appearance-none"
              >
                {COMMON_UNITS.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
                <option value="__custom__">custom…</option>
              </select>
              {unit === '__custom__' && (
                <input
                  type="text"
                  value={customUnit}
                  onChange={(e) => setCustomUnit(e.target.value)}
                  placeholder="e.g. reps"
                  maxLength={30}
                  className="mt-2 w-full h-10 px-3 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-slate-500 transition-colors"
                />
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Default amount
              </label>
              <input
                type="number"
                min={1}
                max={9999}
                value={defaultDuration}
                onChange={(e) => setDefaultDuration(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-800 border border-slate-700 text-sm text-white focus:outline-none focus:border-slate-500 transition-colors"
              />
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 h-10 rounded-xl text-sm font-medium bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`
                flex-1 h-10 rounded-xl text-sm font-semibold text-white transition-all
                bg-gradient-to-r ${colors.gFrom} ${colors.gTo}
                disabled:opacity-50 disabled:cursor-not-allowed
                hover:opacity-90 active:scale-[0.98]
              `}
            >
              {saving ? 'Creating…' : 'Create Habit'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
