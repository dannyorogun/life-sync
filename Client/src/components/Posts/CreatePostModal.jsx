import { useState, useRef } from 'react';
import { CATEGORY_COLORS } from '../../constants/categoryColors';

const CATEGORIES = ['Mental', 'Spiritual', 'Physical'];

export default function CreatePostModal({ onClose, onSave }) {
  const [image,       setImage]       = useState(null);   // File object
  const [preview,     setPreview]     = useState(null);   // object URL
  const [caption,     setCaption]     = useState('');
  const [category,    setCategory]    = useState('');
  const [saving,      setSaving]      = useState(false);
  const [dragOver,    setDragOver]    = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    handleFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image)    return;
    if (!category) return;

    const formData = new FormData();
    formData.append('image',        image);
    formData.append('categoryName', category);
    formData.append('caption',      caption.trim());

    setSaving(true);
    try {
      await onSave(formData);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const canSubmit = image && category && !saving;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl animate-slide-up overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-base font-semibold text-white">New Post</h2>
          <button onClick={onClose} className="btn-ghost px-2 py-1 text-lg leading-none">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">

          {/* Image drop zone */}
          {preview ? (
            <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-800">
              <img src={preview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => { setImage(null); setPreview(null); }}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/80 backdrop-blur-sm text-slate-300 hover:text-white flex items-center justify-center text-sm transition-colors"
              >
                ✕
              </button>
            </div>
          ) : (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`aspect-video rounded-xl border-2 border-dashed flex flex-col items-center justify-center gap-3 cursor-pointer transition-all duration-200 ${
                dragOver
                  ? 'border-blue-500 bg-blue-500/10'
                  : 'border-slate-700 hover:border-slate-500 bg-slate-800/50'
              }`}
            >
              <span className="text-4xl">📷</span>
              <div className="text-center">
                <p className="text-sm font-medium text-slate-300">Drop image here or click to upload</p>
                <p className="text-xs text-slate-500 mt-0.5">JPEG, PNG, GIF, WEBP · max 5 MB</p>
              </div>
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            className="hidden"
            onChange={(e) => handleFile(e.target.files[0])}
          />

          {/* Category */}
          <div>
            <label className="label">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => {
                const c = CATEGORY_COLORS[cat];
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-medium transition-all duration-150 ${
                      active
                        ? `${c.bg} ${c.border} ${c.text}`
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200'
                    }`}
                  >
                    <span>{c.icon}</span>
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Caption */}
          <div>
            <label className="label">
              Caption <span className="text-slate-500 font-normal">(optional)</span>
            </label>
            <div className="relative">
              <textarea
                className="input resize-none h-24 pr-14"
                placeholder="Share your thoughts…"
                maxLength={2200}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
              />
              <span className="absolute bottom-3 right-3 text-xs text-slate-600">
                {caption.length}/2200
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={!canSubmit} className="btn-primary flex-1">
              {saving ? 'Posting…' : 'Share Post'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
