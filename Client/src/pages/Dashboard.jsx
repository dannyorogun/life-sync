import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useProgressStats } from '../hooks/useProgressStats';
import { CATEGORY_COLORS } from '../constants/categoryColors';
import HabitCard from '../components/Habits/HabitCard';
import HabitModal from '../components/Habits/HabitModal';
import WeeklyChart from '../components/Dashboard/WeeklyChart';
import CircularProgress from '../components/Dashboard/CircularProgress';
import api from '../api/axios';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

function formatDate(iso) {
  if (!iso) return '';
  return new Date(iso + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric',
  });
}

export default function Dashboard() {
  const { user } = useAuth();
  const { categories, overall, streak, date, loading, error, logHabit } = useProgressStats();

  const [weeklyData,    setWeeklyData]    = useState(null);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [selectedColor, setSelectedColor] = useState(null);

  useEffect(() => {
    api.get('/dashboard/weekly').then((r) => setWeeklyData(r.data)).catch(() => {});
  }, []);

  const openModal = (habit, color) => { setSelectedHabit(habit); setSelectedColor(color); };

  const handleToggle = async (habit, color) => {
    const next = !habit.log?.completed;
    try {
      await logHabit(habit.id, {
        completed: next,
        duration:  habit.log?.duration ?? habit.defaultDuration ?? null,
        quantity:  habit.log?.quantity ?? null,
        notes:     habit.log?.notes    ?? null,
      });
      toast.success(next ? `${habit.name} completed! 🎉` : 'Marked incomplete');
    } catch { toast.error('Failed to update habit'); }
  };

  const handleSave = async (data) => {
    try {
      await logHabit(selectedHabit.id, data);
      toast.success('Progress saved');
      setSelectedHabit(null);
    } catch { toast.error('Failed to save'); }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="w-10 h-10 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
      <p className="text-slate-500 text-sm">Loading your day…</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <span className="text-4xl">⚠️</span>
      <p className="text-slate-400 text-sm">{error}</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">

      {/* ── Welcome banner ─────────────────────────────────────────────── */}
      <div className="relative overflow-hidden card border-blue-500/20 bg-gradient-to-br from-blue-500/10 via-slate-900 to-slate-900 p-6">
        {/* Decorative blobs */}
        <div className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full bg-blue-500/8 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-purple-500/8 blur-3xl" />

        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          {/* Greeting */}
          <div>
            <p className="text-xs text-slate-500 font-medium tracking-wide uppercase mb-1">
              {formatDate(date)}
            </p>
            <h2 className="text-2xl font-bold text-white">
              {getGreeting()}, {user?.name?.split(' ')[0] || user?.username} 👋
            </h2>
            <p className="text-slate-400 text-sm mt-1.5">
              {overall.completed === 0
                ? "Let's build momentum — start your first habit."
                : overall.completed === overall.total
                  ? '🏆 Perfect day — every habit complete!'
                  : `${overall.total - overall.completed} habit${overall.total - overall.completed !== 1 ? 's' : ''} remaining today.`}
            </p>
          </div>

          {/* Stats */}
          <div className="flex items-stretch gap-3 flex-shrink-0">
            <div className="flex flex-col items-center px-5 py-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 min-w-[76px]">
              <span className="text-xl">🔥</span>
              <span className="text-2xl font-bold text-amber-400 leading-none mt-1">{streak}</span>
              <span className="text-xs text-slate-500 mt-1">day streak</span>
            </div>
            <div className="flex flex-col items-center px-5 py-3 rounded-2xl bg-slate-800 border border-slate-700 min-w-[76px]">
              <div className="relative w-12 h-12">
                <CircularProgress percentage={overall.percentage} size={48} strokeWidth={5} color="#3b82f6" />
                <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                  {overall.percentage}%
                </span>
              </div>
              <span className="text-xs text-slate-500 mt-1">{overall.completed}/{overall.total}</span>
            </div>
          </div>
        </div>

        {/* Overall progress bar */}
        <div className="relative mt-5">
          <div className="flex justify-between text-xs text-slate-500 mb-1.5">
            <span>Today's overall progress</span>
            <span>{overall.completed} / {overall.total} habits</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill bg-gradient-to-r from-blue-500 to-blue-700 animate-progress"
              style={{ width: `${overall.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* ── Category quick-summary row ──────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        {categories.map((cat) => {
          const c = CATEGORY_COLORS[cat.name];
          if (!c) return null;
          return (
            <div
              key={cat.id}
              className={`card p-4 border ${c.border} transition-all duration-200 hover:-translate-y-0.5 hover:border-opacity-60`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg bg-gradient-to-br ${c.gFrom} ${c.gTo}`}>
                  {cat.icon}
                </div>
                <span className={`text-xl font-bold ${c.text}`}>{cat.stats.percentage}%</span>
              </div>
              <p className="text-sm font-semibold text-white">{cat.name}</p>
              <p className="text-xs text-slate-500 mt-0.5">{cat.stats.completed}/{cat.stats.total} done</p>
              <div className="progress-track mt-2 h-1.5">
                <div
                  className={`progress-fill bg-gradient-to-r ${c.gFrom} ${c.gTo}`}
                  style={{ width: `${cat.stats.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Category sections ───────────────────────────────────────────── */}
      {categories.map((cat, catIndex) => {
        const c = CATEGORY_COLORS[cat.name];
        if (!c) return null;

        return (
          <section key={cat.id} className="animate-slide-up-sm" style={{ animationDelay: `${catIndex * 80}ms` }}>

            {/* Section header */}
            <div className={`card p-5 border ${c.border} mb-4 transition-all duration-200`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 bg-gradient-to-br ${c.gFrom} ${c.gTo} shadow-lg`}
                    style={{ boxShadow: `0 4px 14px ${c.hex}30` }}
                  >
                    {cat.icon}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-white">{cat.name}</h3>
                    <p className="text-slate-500 text-xs truncate hidden sm:block">{c.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-5">
                  {cat.stats.totalDuration > 0 && (
                    <div className="text-right">
                      <p className="text-base font-bold text-white">{cat.stats.totalDuration}m</p>
                      <p className="text-xs text-slate-500">logged</p>
                    </div>
                  )}
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${c.text}`}>{cat.stats.percentage}%</p>
                    <p className="text-xs text-slate-500">{cat.stats.completed}/{cat.stats.total} done</p>
                  </div>
                </div>
              </div>

              {/* Progress bar + pips */}
              <div className="mt-4">
                <div className="progress-track">
                  <div
                    className={`progress-fill bg-gradient-to-r ${c.gFrom} ${c.gTo} animate-progress`}
                    style={{ width: `${cat.stats.percentage}%` }}
                  />
                </div>
                <div className="pip-row">
                  {cat.habits.map((h) => (
                    <div
                      key={h.id}
                      title={`${h.name}${h.log?.completed ? ' ✓' : ''}`}
                      className={h.log?.completed
                        ? `pip-active ${c.track}`
                        : 'pip'
                      }
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Habits grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
              {cat.habits.map((habit, i) => (
                <div
                  key={habit.id}
                  className="animate-slide-up-sm"
                  style={{ animationDelay: `${catIndex * 80 + i * 30}ms` }}
                >
                  <HabitCard
                    habit={habit}
                    log={habit.log}
                    colors={c}
                    onToggleComplete={() => handleToggle(habit, c)}
                    onLogClick={() => openModal(habit, c)}
                  />
                </div>
              ))}
            </div>
          </section>
        );
      })}

      {/* ── Weekly chart ────────────────────────────────────────────────── */}
      {weeklyData && (
        <div className="card p-6">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <h3 className="text-lg font-semibold text-white">7-Day Activity</h3>
              <p className="text-xs text-slate-500 mt-0.5">Completed habits per day this week</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="w-2.5 h-2.5 rounded-sm bg-blue-500 inline-block" />
              <span>Today</span>
              <span className="w-2.5 h-2.5 rounded-sm bg-slate-700 inline-block ml-2" />
              <span>Other days</span>
            </div>
          </div>
          <WeeklyChart data={weeklyData.days} />
        </div>
      )}

      {/* ── Log modal ───────────────────────────────────────────────────── */}
      {selectedHabit && (
        <HabitModal
          habit={selectedHabit}
          log={selectedHabit.log}
          colors={selectedColor}
          onClose={() => setSelectedHabit(null)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
