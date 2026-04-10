import { useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useProgressStats } from '../hooks/useProgressStats';
import { CATEGORY_COLORS } from '../constants/categoryColors';
import HabitCard from '../components/Habits/HabitCard';
import HabitModal from '../components/Habits/HabitModal';
import CreateHabitModal from '../components/Habits/CreateHabitModal';

export default function CategoryPage() {
  const { categoryName } = useParams();
  const colors = CATEGORY_COLORS[categoryName] || CATEGORY_COLORS.Mental;

  const { categories, loading, error, logHabit, createHabit, deleteHabit } = useProgressStats();
  const [selectedHabit,  setSelectedHabit]  = useState(null);
  const [showCreate,     setShowCreate]     = useState(false);

  const category = categories.find((c) => c.name === categoryName);
  const habits   = category?.habits || [];
  const stats    = category?.stats  || { completed: 0, total: 0, percentage: 0, totalDuration: 0 };

  const handleToggleComplete = async (habit) => {
    const newCompleted = !habit.log?.completed;
    try {
      await logHabit(habit.id, {
        completed: newCompleted,
        duration:  habit.log?.duration ?? habit.defaultDuration ?? null,
        quantity:  habit.log?.quantity ?? null,
        notes:     habit.log?.notes    ?? null,
      });
      toast.success(newCompleted ? `${habit.name} completed! 🎉` : 'Marked incomplete');
    } catch {
      toast.error('Failed to update');
    }
  };

  const handleModalSave = async (data) => {
    try {
      await logHabit(selectedHabit.id, data);
      toast.success('Progress saved');
      setSelectedHabit(null);
    } catch {
      toast.error('Failed to save');
    }
  };

  const handleCreateHabit = async (data) => {
    await createHabit(data);
    toast.success('Custom habit created!');
    setShowCreate(false);
  };

  const handleDeleteHabit = async (habit) => {
    if (!window.confirm(`Delete "${habit.name}"? All logged progress for this habit will also be removed.`)) return;
    try {
      await deleteHabit(habit.id);
      toast.success(`"${habit.name}" deleted`);
    } catch {
      toast.error('Failed to delete habit');
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <span className="text-4xl">⚠️</span>
      <p className="text-slate-400 text-sm">{error}</p>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">

      {/* Header */}
      <div className={`card p-6 border ${colors.border}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl bg-gradient-to-br ${colors.gFrom} ${colors.gTo} shadow-2xl`}>
              {category?.icon}
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">{categoryName}</h2>
              <p className="text-slate-400 text-sm">{colors.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-5 sm:flex-col sm:items-end">
            <div className="text-right">
              <div className={`text-3xl font-bold ${colors.text}`}>{stats.percentage}%</div>
              <div className="text-xs text-slate-500">{stats.completed}/{stats.total} done</div>
            </div>
            {stats.totalDuration > 0 && (
              <div className="text-right">
                <div className="text-lg font-bold text-white">{stats.totalDuration}m</div>
                <div className="text-xs text-slate-500">logged today</div>
              </div>
            )}
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-4">
          <div className="h-2.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${colors.gFrom} ${colors.gTo} transition-all duration-700`}
              style={{ width: `${stats.percentage}%` }}
            />
          </div>
          <div className="flex gap-1.5 mt-2">
            {habits.map((h) => (
              <div
                key={h.id}
                title={h.name}
                className={`flex-1 h-1 rounded-full transition-all duration-500 ${
                  h.log?.completed ? colors.track : 'bg-slate-700'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Section header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
          Habits ({habits.length})
        </h3>
        <button
          onClick={() => setShowCreate(true)}
          className={`
            flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold
            bg-gradient-to-r ${colors.gFrom} ${colors.gTo} text-white
            hover:opacity-90 active:scale-[0.97] transition-all duration-150
            shadow-sm
          `}
        >
          <span className="text-sm leading-none">+</span>
          Add custom habit
        </button>
      </div>

      {/* Habits grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {habits.map((habit) => (
          <HabitCard
            key={habit.id}
            habit={habit}
            log={habit.log}
            colors={colors}
            onToggleComplete={() => handleToggleComplete(habit)}
            onLogClick={() => setSelectedHabit(habit)}
            // Only custom habits (userId !== null) get a delete button
            onDelete={habit.userId ? () => handleDeleteHabit(habit) : undefined}
          />
        ))}
      </div>

      {/* Log modal */}
      {selectedHabit && (
        <HabitModal
          habit={selectedHabit}
          log={selectedHabit.log}
          colors={colors}
          onClose={() => setSelectedHabit(null)}
          onSave={handleModalSave}
        />
      )}

      {/* Create habit modal */}
      {showCreate && category && (
        <CreateHabitModal
          categoryId={category.id}
          categoryName={categoryName}
          colors={colors}
          onClose={() => setShowCreate(false)}
          onSave={handleCreateHabit}
        />
      )}
    </div>
  );
}
