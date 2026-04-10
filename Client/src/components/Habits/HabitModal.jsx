/**
 * HabitModal
 *
 * Slide-up modal for logging time spent, quantity, notes, and completion
 * for a single habit. Works for both Dashboard and CategoryPage.
 *
 * Props:
 *   habit   — { id, name, description, icon, unit, defaultDuration }
 *   log     — existing log row | null
 *   colors  — { gFrom, gTo, bg, text, border }
 *   onClose — () => void
 *   onSave  — (data: { completed, duration, quantity, notes }) => void
 */

import { useState, useEffect } from 'react';

export default function HabitModal({ habit, log, colors, onClose, onSave }) {
  const [form, setForm] = useState({
    completed: false,
    duration:  '',
    quantity:  '',
    notes:     '',
  });
  const [saving, setSaving] = useState(false);

  // Populate from existing log when modal opens
  useEffect(() => {
    setForm({
      completed: log?.completed  ?? false,
      duration:  log?.duration   ?? habit.defaultDuration ?? '',
      quantity:  log?.quantity   ?? '',
      notes:     log?.notes      ?? '',
    });
  }, [log, habit]);

  const isTimeUnit  = habit.unit === 'minutes' || habit.unit === 'hours';
  const isCountUnit = !isTimeUnit;

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        completed: form.completed,
        duration:  form.duration !== '' ? parseInt(form.duration, 10)  : null,
        quantity:  form.quantity !== '' ? parseFloat(form.quantity)    : null,
        notes:     form.notes   !== '' ? form.notes.trim()             : null,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative w-full sm:max-w-md bg-slate-900 border border-slate-700 sm:rounded-2xl rounded-t-3xl shadow-2xl animate-slide-up">

        {/* Drag handle (mobile) */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-slate-600" />
        </div>

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl bg-gradient-to-br ${colors.gFrom} ${colors.gTo} shadow-lg`}>
                {habit.icon}
              </div>
              <div>
                <h3 className="font-bold text-white text-base leading-tight">{habit.name}</h3>
                <p className={`text-xs ${colors.text} mt-0.5`}>Logging for today</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-slate-500 hover:text-slate-300 transition-colors p-1.5 rounded-lg hover:bg-slate-800"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">

            {/* Completion toggle */}
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, completed: !f.completed }))}
              className={`
                w-full flex items-center gap-3 p-4 rounded-xl border transition-all duration-200
                ${form.completed
                  ? `${colors.bg} ${colors.border}`
                  : 'bg-slate-800 border-slate-700 hover:border-slate-600'
                }
              `}
            >
              <div
                className={`
                  w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0
                  transition-all duration-200
                  ${form.completed
                    ? `bg-gradient-to-br ${colors.gFrom} ${colors.gTo} border-transparent text-white`
                    : 'border-slate-500'
                  }
                `}
              >
                {form.completed && (
                  <svg className="w-3 h-3" viewBox="0 0 12 12" fill="none">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </div>
              <div className="text-left">
                <p className={`text-sm font-semibold ${form.completed ? 'text-white' : 'text-slate-400'}`}>
                  {form.completed ? 'Completed ✓' : 'Mark as completed'}
                </p>
                <p className="text-xs text-slate-500">Tap to toggle</p>
              </div>
            </button>

            {/* Duration (time-based habits) */}
            {isTimeUnit && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Time spent
                  <span className="text-slate-500 font-normal ml-1.5">({habit.unit})</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    className="input flex-1"
                    placeholder={`e.g. ${habit.defaultDuration}`}
                    min="1"
                    value={form.duration}
                    onChange={set('duration')}
                  />
                  {/* Quick presets */}
                  <div className="flex gap-1">
                    {[15, 30, 60].map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setForm((f) => ({ ...f, duration: v }))}
                        className={`px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                          Number(form.duration) === v
                            ? `${colors.bg} ${colors.text}`
                            : 'bg-slate-800 text-slate-500 hover:text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        {v}m
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quantity (non-time habits: calories, glasses, etc.) */}
            {isCountUnit && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Amount
                  <span className="text-slate-500 font-normal ml-1.5">({habit.unit})</span>
                </label>
                <input
                  type="number"
                  className="input"
                  placeholder={`e.g. ${habit.defaultDuration}`}
                  min="0"
                  step="0.1"
                  value={form.quantity}
                  onChange={set('quantity')}
                />
              </div>
            )}

            {/* Optional quantity for time-based habits */}
            {isTimeUnit && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">
                  Extra quantity
                  <span className="text-slate-500 font-normal ml-1.5">(optional — pages, reps, etc.)</span>
                </label>
                <input
                  type="number"
                  className="input"
                  placeholder="e.g. 25 pages"
                  min="0"
                  step="1"
                  value={form.quantity}
                  onChange={set('quantity')}
                />
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Notes
                <span className="text-slate-500 font-normal ml-1.5">(optional)</span>
              </label>
              <textarea
                className="input resize-none"
                rows={3}
                placeholder="How did it go? Any reflections or observations…"
                value={form.notes}
                onChange={set('notes')}
                maxLength={2000}
              />
              {form.notes.length > 1800 && (
                <p className="text-xs text-slate-500 mt-1 text-right">{form.notes.length}/2000</p>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <button type="button" onClick={onClose} className="btn-secondary flex-1">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary flex-1">
                {saving
                  ? <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Saving…
                    </span>
                  : 'Save Log'
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
