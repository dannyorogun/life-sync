/**
 * CreatePost
 *
 * Modal for composing a new post.
 * Mobile: slides up from the bottom.
 * sm+:    centered dialog.
 *
 * FormData sent to onSave:
 *   image        – File
 *   categoryId   – UUID
 *   caption      – string (may be empty)
 */

import { useState, useRef } from 'react';
import { CATEGORY_COLORS } from '../../constants/categoryColors';

const ACCEPTED = 'image/jpeg,image/png,image/gif,image/webp';

// Coloured ring on active category button
const ACTIVE_RING = {
  Mental:   'ring-blue-500/50',
  Spiritual:'ring-purple-500/50',
  Physical: 'ring-green-500/50',
};

export default function CreatePost({ categories, onSave, onClose }) {
  const [image,    setImage]    = useState(null);
  const [preview,  setPreview]  = useState(null);
  const [caption,  setCaption]  = useState('');
  const [catId,    setCatId]    = useState('');
  const [saving,   setSaving]   = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [error,    setError]    = useState('');

  const fileRef   = useRef(null);
  const activecat = categories.find((c) => c.id === catId);

  /* ── File helpers ─────────────────────────────────────────────────────────── */

  const applyFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a JPEG, PNG, GIF, or WEBP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be 5 MB or smaller.');
      return;
    }
    setError('');
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview(null);
  };

  /* ── Submit ───────────────────────────────────────────────────────────────── */

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return setError('Please select an image.');
    if (!catId) return setError('Please choose a category.');

    const fd = new FormData();
    fd.append('image',      image);
    fd.append('categoryId', catId);
    fd.append('caption',    caption.trim());

    setSaving(true);
    setError('');
    try {
      await onSave(fd);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not share post. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  /* ── Render ───────────────────────────────────────────────────────────────── */

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">

      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Sheet */}
      <div className="
        relative w-full sm:max-w-lg
        bg-slate-900 border border-slate-700
        rounded-t-3xl sm:rounded-2xl
        shadow-2xl animate-slide-up
        overflow-hidden
        max-h-[92dvh] flex flex-col
      ">

        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-3 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-700" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 flex-shrink-0">
          <div>
            <h2 className="text-base font-semibold text-white">New Post</h2>
            <p className="text-xs text-slate-500 mt-0.5">Share your moment</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-slate-400 hover:text-white transition-colors text-sm"
          >
            ✕
          </button>
        </div>

        {/* Scrollable body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">

          {/* ── Drop zone / preview ──────────────────────────────────────── */}
          {preview ? (
            <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-slate-800 group/img">
              <img
                src={preview}
                alt="Preview"
                className="w-full h-full object-cover"
              />
              {/* Overlay on hover */}
              <div className="absolute inset-0 bg-black/0 group-hover/img:bg-black/30 transition-colors duration-200 flex items-center justify-center">
                <button
                  type="button"
                  onClick={clearImage}
                  className="
                    opacity-0 group-hover/img:opacity-100
                    w-10 h-10 rounded-full
                    bg-slate-900/90 backdrop-blur-sm
                    flex items-center justify-center
                    text-white hover:text-rose-400
                    transition-all duration-200
                  "
                >
                  🗑
                </button>
              </div>
              {/* Filename */}
              <div className="absolute bottom-2 left-2 right-2 flex justify-between items-end">
                <span className="text-[10px] text-white/50 bg-slate-900/60 px-2 py-0.5 rounded-full backdrop-blur-sm truncate max-w-[70%]">
                  {image?.name}
                </span>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-[10px] text-white/70 bg-slate-900/70 px-2 py-0.5 rounded-full backdrop-blur-sm hover:text-white transition-colors"
                >
                  Change
                </button>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); applyFile(e.dataTransfer.files[0]); }}
              onClick={() => fileRef.current?.click()}
              className={`
                aspect-[4/3] rounded-2xl border-2 border-dashed
                flex flex-col items-center justify-center gap-4
                cursor-pointer select-none
                transition-all duration-200
                ${dragOver
                  ? 'border-blue-500 bg-blue-500/10 scale-[1.01]'
                  : 'border-slate-700 bg-slate-800/40 hover:border-slate-500 hover:bg-slate-800/70'}
              `}
            >
              <div className={`
                w-16 h-16 rounded-2xl flex items-center justify-center text-3xl
                transition-all duration-200
                ${dragOver ? 'bg-blue-500/20 scale-110' : 'bg-slate-800'}
              `}>
                📷
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-slate-200">
                  {dragOver ? 'Drop to upload' : <>Drop image or <span className="text-blue-400">browse</span></>}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  JPEG · PNG · GIF · WEBP &nbsp;·&nbsp; max 5 MB
                </p>
              </div>
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            accept={ACCEPTED}
            className="hidden"
            onChange={(e) => applyFile(e.target.files[0])}
          />

          {/* ── Category ─────────────────────────────────────────────────── */}
          <div>
            <label className="label">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {categories.map((cat) => {
                const c      = CATEGORY_COLORS[cat.name];
                const active = catId === cat.id;
                if (!c) return null;

                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCatId(cat.id)}
                    className={`
                      flex flex-col items-center gap-1.5
                      py-3 rounded-2xl border text-xs font-semibold
                      transition-all duration-150
                      ${active
                        ? `${c.bg} ${c.border} ${c.text} ring-2 ${ACTIVE_RING[cat.name] ?? ''} ring-offset-1 ring-offset-slate-900`
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200 hover:bg-slate-700/60'}
                    `}
                  >
                    <span className="text-xl leading-none">{cat.icon ?? c.icon}</span>
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Caption ──────────────────────────────────────────────────── */}
          <div>
            <label className="label">
              Caption
              <span className="text-slate-500 font-normal ml-1">(optional)</span>
            </label>
            <div className="relative">
              <textarea
                className="input resize-none h-24 pr-14"
                placeholder="Share what this moment means to you…"
                maxLength={2200}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
              <span className={`absolute bottom-3 right-3 text-xs select-none ${caption.length > 2000 ? 'text-amber-400' : 'text-slate-600'}`}>
                {caption.length}/2200
              </span>
            </div>
          </div>

          {/* ── Error banner ──────────────────────────────────────────────── */}
          {error && (
            <div className="flex items-start gap-2.5 text-sm text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-3">
              <span className="flex-shrink-0 mt-0.5">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* ── Actions ──────────────────────────────────────────────────── */}
          <div className="flex gap-3 pt-1 pb-safe">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={!image || !catId || saving}
              className="btn-primary flex-1 relative"
            >
              {saving ? (
                <span className="flex items-center gap-2 justify-center">
                  <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                  Posting…
                </span>
              ) : (
                'Share Post'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
