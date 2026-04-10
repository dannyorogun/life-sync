/**
 * PostCard
 *
 * Social-feed card layout:
 *   ┌─ header: avatar · name · handle · time · category badge ─┐
 *   │  image (inset, rounded)                                   │
 *   │  caption                                                  │
 *   │  action bar: ♥ like · 💬 comment count                   │
 *   │  comment preview (3) · "view all" link                   │
 *   │  comment input                                            │
 *   └───────────────────────────────────────────────────────────┘
 */

import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { CATEGORY_COLORS } from '../../constants/categoryColors';
import api from '../../api/axios';

const CAPTION_LIMIT = 180;

const CARD_VARIANT = {
  Mental:    'card-blue',
  Spiritual: 'card-purple',
  Physical:  'card-green',
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1)  return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24)  return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7)  return `${days}d ago`;
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function PostCard({ post, onDelete }) {
  const { user } = useAuth();

  // image
  const [imgError, setImgError] = useState(false);

  // caption expand
  const [expanded, setExpanded] = useState(false);

  // delete
  const [deleting, setDeleting] = useState(false);

  // likes (optimistic)
  const [liked,     setLiked]     = useState(post.isLiked);
  const [likeCount, setLikeCount] = useState(post.likeCount ?? 0);
  const [liking,    setLiking]    = useState(false);

  // comments
  const [comments,     setComments]     = useState(post.comments ?? []);
  const [commentCount, setCommentCount] = useState(post.commentCount ?? 0);
  const [showAll,      setShowAll]      = useState(false);
  const [loadingAll,   setLoadingAll]   = useState(false);
  const [commentText,  setCommentText]  = useState('');
  const [submitting,   setSubmitting]   = useState(false);

  const c         = CATEGORY_COLORS[post.category?.name] ?? CATEGORY_COLORS.Mental;
  const cardClass = CARD_VARIANT[post.category?.name] ?? 'card';
  const isOwner   = user?.id === post.author?.id;
  const caption   = post.caption ?? '';
  const isLong    = caption.length > CAPTION_LIMIT;
  const shown     = isLong && !expanded ? `${caption.slice(0, CAPTION_LIMIT)}…` : caption;
  const initial   = post.author?.name?.charAt(0).toUpperCase() ?? '?';

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (!onDelete) return;
    setDeleting(true);
    try { await onDelete(post.id); }
    finally { setDeleting(false); }
  };

  const handleLike = async () => {
    if (liking) return;
    // optimistic update
    setLiked((prev) => !prev);
    setLikeCount((prev) => liked ? prev - 1 : prev + 1);
    setLiking(true);
    try {
      const { data } = await api.post(`/posts/${post.id}/like`);
      setLiked(data.liked);
      setLikeCount(data.likeCount);
    } catch {
      // revert on error
      setLiked((prev) => !prev);
      setLikeCount((prev) => liked ? prev + 1 : prev - 1);
    } finally {
      setLiking(false);
    }
  };

  const handleViewAll = async () => {
    if (loadingAll) return;
    setLoadingAll(true);
    try {
      const { data } = await api.get(`/posts/${post.id}/comments`);
      setComments(data.comments);
      setShowAll(true);
    } catch {
      // silently fail — preview still visible
    } finally {
      setLoadingAll(false);
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text || submitting) return;

    setSubmitting(true);
    try {
      const { data } = await api.post(`/posts/${post.id}/comments`, { text });
      setComments((prev) => [...prev, data.comment]);
      setCommentCount((prev) => prev + 1);
      setCommentText('');
    } catch {
      // leave input intact so the user can retry
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/posts/${post.id}/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setCommentCount((prev) => prev - 1);
    } catch {
      // ignore
    }
  };

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <article className={`${cardClass} group overflow-hidden transition-all duration-300 hover:-translate-y-0.5`}>

      {/* ── Header ────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3 gap-3">

        {/* Left: avatar + author */}
        <div className="flex items-center gap-3 min-w-0">
          <div className={`
            w-10 h-10 rounded-full flex-shrink-0
            flex items-center justify-center
            text-sm font-bold text-white
            bg-gradient-to-br ${c.gFrom} ${c.gTo}
            ring-2 ring-slate-800
          `}>
            {initial}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white truncate leading-tight">
              {post.author?.name}
            </p>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              @{post.author?.username}
              <span className="mx-1">·</span>
              {timeAgo(post.createdAt)}
            </p>
          </div>
        </div>

        {/* Right: category badge */}
        <div className={`
          flex items-center gap-1.5 px-3 py-1 rounded-full flex-shrink-0
          text-xs font-semibold border
          ${c.bg} ${c.border} ${c.text}
        `}>
          <span className="text-sm leading-none">{post.category?.icon ?? c.icon}</span>
          <span>{post.category?.name}</span>
        </div>
      </div>

      {/* ── Image ─────────────────────────────────────────────────────────── */}
      <div className="px-3">
        <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-800">
          {imgError ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-600">
              <span className="text-4xl opacity-40">🖼️</span>
              <p className="text-xs">Image unavailable</p>
            </div>
          ) : (
            <img
              src={post.imageUrl}
              alt={caption || `${post.author?.name}'s post`}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              onError={() => setImgError(true)}
            />
          )}
          {!imgError && (
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/30 to-transparent pointer-events-none" />
          )}
        </div>
      </div>

      {/* ── Caption ───────────────────────────────────────────────────────── */}
      <div className="px-4 pt-3 pb-1 flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          {caption ? (
            <p className="text-sm text-slate-300 leading-relaxed">
              {shown}
              {isLong && (
                <button
                  onClick={() => setExpanded((e) => !e)}
                  className={`ml-1 font-medium ${c.text} hover:underline focus:outline-none`}
                >
                  {expanded ? 'less' : 'more'}
                </button>
              )}
            </p>
          ) : (
            <p className="text-xs text-slate-600 italic">No caption</p>
          )}
        </div>

        {/* Delete — owner only, visible on hover */}
        {isOwner && onDelete && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            title="Delete post"
            className="
              flex-shrink-0 w-7 h-7 rounded-full
              bg-slate-800 border border-slate-700
              flex items-center justify-center
              text-xs text-slate-500 hover:text-rose-400 hover:border-rose-500/50 hover:bg-rose-500/10
              opacity-0 group-hover:opacity-100
              disabled:opacity-40 disabled:cursor-not-allowed
              transition-all duration-200
            "
          >
            {deleting ? '…' : '✕'}
          </button>
        )}
      </div>

      {/* ── Action bar: like · comment count ──────────────────────────────── */}
      <div className="px-4 py-2 flex items-center gap-5 border-t border-slate-800/60">

        {/* Like */}
        <button
          onClick={handleLike}
          disabled={liking}
          className={`
            flex items-center gap-1.5 text-sm font-medium
            transition-colors duration-150
            disabled:opacity-50 disabled:cursor-not-allowed
            ${liked ? 'text-rose-400 hover:text-rose-300' : 'text-slate-500 hover:text-rose-400'}
          `}
        >
          <span className={`text-base transition-transform duration-150 ${liking ? 'scale-125' : 'scale-100'}`}>
            {liked ? '♥' : '♡'}
          </span>
          <span>{likeCount}</span>
        </button>

        {/* Comment count badge */}
        <div className="flex items-center gap-1.5 text-sm text-slate-500">
          <span className="text-base">💬</span>
          <span>{commentCount}</span>
        </div>
      </div>

      {/* ── Comment preview ───────────────────────────────────────────────── */}
      {comments.length > 0 && (
        <div className="px-4 pb-2 space-y-2">
          {comments.map((comment) => (
            <div key={comment.id} className="flex items-start gap-2 group/comment">
              {/* Mini avatar */}
              <div className={`
                w-6 h-6 rounded-full flex-shrink-0 mt-0.5
                flex items-center justify-center
                text-[10px] font-bold text-white
                bg-gradient-to-br ${c.gFrom} ${c.gTo}
              `}>
                {comment.author?.name?.charAt(0).toUpperCase() ?? '?'}
              </div>

              <div className="flex-1 min-w-0">
                <span className="text-xs font-semibold text-slate-300 mr-1.5">
                  {comment.author?.username ?? comment.author?.name}
                </span>
                <span className="text-xs text-slate-400 break-words">{comment.text}</span>
              </div>

              {/* Delete own comment */}
              {user?.id === comment.author?.id && (
                <button
                  onClick={() => handleDeleteComment(comment.id)}
                  title="Delete comment"
                  className="
                    flex-shrink-0 w-4 h-4 rounded
                    text-[10px] text-slate-600 hover:text-rose-400
                    opacity-0 group-hover/comment:opacity-100
                    transition-all duration-150
                  "
                >
                  ✕
                </button>
              )}
            </div>
          ))}

          {/* "View all" — only when more comments exist and not yet showing all */}
          {!showAll && commentCount > comments.length && (
            <button
              onClick={handleViewAll}
              disabled={loadingAll}
              className={`text-xs font-medium ${c.text} hover:underline disabled:opacity-50`}
            >
              {loadingAll ? 'Loading…' : `View all ${commentCount} comments`}
            </button>
          )}
        </div>
      )}

      {/* ── Comment input ─────────────────────────────────────────────────── */}
      <form onSubmit={handleSubmitComment} className="px-4 pb-4 pt-2 flex items-center gap-2">
        <input
          type="text"
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          placeholder="Add a comment…"
          maxLength={500}
          className="
            flex-1 min-w-0 h-8 px-3 rounded-full
            bg-slate-800 border border-slate-700
            text-xs text-slate-300 placeholder-slate-600
            focus:outline-none focus:border-slate-500
            transition-colors duration-150
          "
        />
        <button
          type="submit"
          disabled={!commentText.trim() || submitting}
          className={`
            h-8 px-3 rounded-full text-xs font-semibold
            ${c.bg} ${c.text} border ${c.border}
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-opacity duration-150
          `}
        >
          {submitting ? '…' : 'Post'}
        </button>
      </form>

    </article>
  );
}
