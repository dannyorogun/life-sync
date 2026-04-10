/**
 * useProgressStats
 *
 * Fetches today's per-category habit stats + streak in one shot.
 * Exposes a `logHabit` function that POSTs to /progress and
 * optimistically updates the local category/habit state so the UI
 * responds instantly without waiting for a refetch.
 */

import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

import { CATEGORY_ORDER } from '../constants/categoryColors';

export function useProgressStats() {
  const [categories, setCategories]   = useState([]);
  const [overall,    setOverall]      = useState({ completed: 0, total: 21, percentage: 0 });
  const [streak,     setStreak]       = useState(0);
  const [date,       setDate]         = useState('');
  const [loading,    setLoading]      = useState(true);
  const [error,      setError]        = useState(null);

  // ── Fetch ──────────────────────────────────────────────────────────────────

  const fetchStats = useCallback(async () => {
    try {
      setError(null);
      const [statsRes, streakRes] = await Promise.all([
        api.get('/progress/stats'),
        api.get('/dashboard/streak'),
      ]);

      // Sort into the fixed display order
      const sorted = [...(statsRes.data.categories || [])].sort(
        (a, b) => CATEGORY_ORDER.indexOf(a.name) - CATEGORY_ORDER.indexOf(b.name)
      );

      setCategories(sorted);
      setOverall(statsRes.data.overall);
      setDate(statsRes.data.date);
      setStreak(streakRes.data.streak);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load progress');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  // ── Log / update a habit (optimistic) ─────────────────────────────────────

  const logHabit = useCallback(async (habitId, data) => {
    const today = new Date().toISOString().split('T')[0];

    // 1. Optimistically update local state so UI is instant
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        habits: cat.habits.map((h) =>
          h.id !== habitId
            ? h
            : {
                ...h,
                log: {
                  ...(h.log || {}),
                  completed: data.completed ?? h.log?.completed ?? false,
                  duration:  data.duration  !== undefined ? data.duration  : h.log?.duration,
                  quantity:  data.quantity  !== undefined ? data.quantity  : h.log?.quantity,
                  notes:     data.notes     !== undefined ? data.notes     : h.log?.notes,
                },
              }
        ),
      }))
    );

    // Recompute overall from updated categories
    setCategories((prev) => {
      const completed = prev.reduce(
        (sum, cat) => sum + cat.habits.filter((h) => h.log?.completed).length, 0
      );
      const total = prev.reduce((sum, cat) => sum + cat.habits.length, 0);
      setOverall({ completed, total, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 });
      return prev;
    });

    // 2. Persist to server
    const res = await api.post('/progress', {
      habitId,
      date: today,
      completed: data.completed ?? false,
      duration:  data.duration  ?? null,
      quantity:  data.quantity  ?? null,
      notes:     data.notes     ?? null,
    });

    // 3. Reconcile with the real saved log (has server-assigned id, etc.)
    const savedLog = res.data.log;
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        habits: cat.habits.map((h) =>
          h.id !== habitId
            ? h
            : {
                ...h,
                log: {
                  id:        savedLog.id,
                  completed: savedLog.completed,
                  duration:  savedLog.duration,
                  quantity:  savedLog.quantity,
                  notes:     savedLog.notes,
                },
              }
        ),
      }))
    );

    return res.data;
  }, []);

  // ── Create a custom habit ──────────────────────────────────────────────────

  const createHabit = useCallback(async (habitData) => {
    const { data } = await api.post('/habits', habitData);
    // Refetch so the new habit appears with correct ordering / log state
    await fetchStats();
    return data.habit;
  }, [fetchStats]);

  // ── Delete a custom habit ──────────────────────────────────────────────────

  const deleteHabit = useCallback(async (habitId) => {
    await api.delete(`/habits/${habitId}`);
    // Optimistically remove from local state
    setCategories((prev) =>
      prev.map((cat) => ({
        ...cat,
        habits: cat.habits.filter((h) => h.id !== habitId),
      }))
    );
    // Recompute overall
    setCategories((prev) => {
      const completed = prev.reduce(
        (sum, cat) => sum + cat.habits.filter((h) => h.log?.completed).length, 0
      );
      const total = prev.reduce((sum, cat) => sum + cat.habits.length, 0);
      setOverall({ completed, total, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 });
      return prev;
    });
  }, []);

  return { categories, overall, streak, date, loading, error, refetch: fetchStats, logHabit, createHabit, deleteHabit };
}
