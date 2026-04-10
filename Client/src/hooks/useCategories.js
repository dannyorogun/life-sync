/**
 * useCategories
 *
 * Fetches the three categories (Mental / Spiritual / Physical) from the API
 * once on mount and memoises the result for the session.
 * Provides a helper to look up a category object by name or id.
 */

import { useState, useEffect } from 'react';
import api from '../api/axios';

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading,    setLoading]    = useState(true);

  useEffect(() => {
    api.get('/categories')
      .then((r) => setCategories(r.data.categories ?? []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const findByName = (name) => categories.find((c) => c.name === name) ?? null;
  const findById   = (id)   => categories.find((c) => c.id   === id)   ?? null;

  return { categories, loading, findByName, findById };
}
