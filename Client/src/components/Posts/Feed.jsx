/**
 * Feed
 *
 * Centered single-column social feed.
 * Owns the loading, error, and empty states so callers stay clean.
 *
 * Props:
 *   posts     – array of post objects
 *   loading   – boolean
 *   error     – string | null
 *   view      – 'feed' | 'mine'  (shapes empty-state copy)
 *   onDelete  – (postId: string) => void
 *   onNewPost – () => void
 */

import PostCard from './PostCard';

export default function Feed({ posts, loading, error, view = 'feed', onDelete, onNewPost }) {

  /* ── Loading ──────────────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-blue-500 border-t-transparent animate-spin" />
        <p className="text-slate-500 text-sm">Loading posts…</p>
      </div>
    );
  }

  /* ── Error ────────────────────────────────────────────────────────────────── */
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <span className="text-4xl">⚠️</span>
        <p className="text-slate-400 text-sm text-center max-w-xs">{error}</p>
      </div>
    );
  }

  /* ── Empty ────────────────────────────────────────────────────────────────── */
  if (posts.length === 0) {
    const copy = view === 'mine'
      ? "You haven't posted anything yet. Share your first moment!"
      : 'No posts here yet. Be the first to share something!';

    return (
      <div className="max-w-2xl mx-auto">
        <div className="card p-14 flex flex-col items-center gap-5 text-center">
          <div className="w-20 h-20 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-4xl">
            📸
          </div>
          <div>
            <p className="text-white font-semibold text-lg">No posts yet</p>
            <p className="text-slate-500 text-sm mt-1.5 max-w-xs">{copy}</p>
          </div>
          {onNewPost && (
            <button onClick={onNewPost} className="btn-primary">
              + New Post
            </button>
          )}
        </div>
      </div>
    );
  }

  /* ── Feed ─────────────────────────────────────────────────────────────────── */
  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {posts.map((post, i) => (
        <div
          key={post.id}
          className="animate-slide-up-sm"
          style={{ animationDelay: `${Math.min(i * 40, 320)}ms` }}
        >
          <PostCard post={post} onDelete={onDelete} />
        </div>
      ))}
    </div>
  );
}
