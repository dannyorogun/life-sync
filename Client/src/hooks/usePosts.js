/**
 * usePosts
 *
 * Fetches posts for a given view + optional category filter.
 *
 * Endpoint selection:
 *   view=feed, no category  → GET /posts
 *   view=feed, categoryId   → GET /posts/category/:categoryId
 *   view=mine               → GET /posts/mine  (then filtered client-side by categoryId)
 *
 * createPost / deletePost optimistically update local state so the UI
 * responds immediately without a full refetch.
 */

import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export function usePosts(view = 'feed', categoryId = null) {
  const [allPosts, setAllPosts] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let endpoint;
      if (view === 'mine') {
        endpoint = '/posts/mine';
      } else if (categoryId) {
        endpoint = `/posts/category/${categoryId}`;
      } else {
        endpoint = '/posts';
      }

      const { data } = await api.get(endpoint);
      setAllPosts(data.posts ?? []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [view, categoryId]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  // For 'mine' view, category filtering is done client-side
  const posts = view === 'mine' && categoryId
    ? allPosts.filter((p) => p.category?.id === categoryId)
    : allPosts;

  const createPost = async (formData) => {
    const { data } = await api.post('/posts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    setAllPosts((prev) => [data.post, ...prev]);
    return data.post;
  };

  const deletePost = async (postId) => {
    await api.delete(`/posts/${postId}`);
    setAllPosts((prev) => prev.filter((p) => p.id !== postId));
  };

  return { posts, loading, error, refetch: fetchPosts, createPost, deletePost };
}
