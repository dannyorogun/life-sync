import { useState } from 'react';
import toast from 'react-hot-toast';
import { usePosts }      from '../hooks/usePosts';
import { useCategories } from '../hooks/useCategories';
import CategoryFilter    from '../components/Posts/CategoryFilter';
import Feed              from '../components/Posts/Feed';
import CreatePost        from '../components/Posts/CreatePost';

const VIEWS = [
  { key: 'feed', label: 'All Posts' },
  { key: 'mine', label: 'My Posts'  },
];

export default function FeedPage() {
  const [view,        setView]        = useState('feed');
  const [selectedCat, setSelectedCat] = useState(null);
  const [showCreate,  setShowCreate]  = useState(false);

  const { categories, loading: catsLoading } = useCategories();
  const { posts, loading, error, createPost, deletePost } = usePosts(view, selectedCat);

  /* ── Handlers ─────────────────────────────────────────────────────────────── */

  const handleCreate = async (formData) => {
    await createPost(formData);
    toast.success('Post shared! 🎉');
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await deletePost(postId);
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const handleViewChange = (newView) => {
    setView(newView);
    setSelectedCat(null);
  };

  /* ── Render ───────────────────────────────────────────────────────────────── */

  return (
    <div className="space-y-6 animate-fade-in pb-24 sm:pb-8">

      {/* ── Page header ────────────────────────────────────────────────────── */}
      <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Community Feed</h2>
          <p className="text-slate-400 text-sm mt-0.5">Share your journey, inspire others</p>
        </div>
        {/* Desktop compose button */}
        <button
          onClick={() => setShowCreate(true)}
          className="btn-primary hidden sm:inline-flex"
        >
          + New Post
        </button>
      </div>

      {/* ── Controls ───────────────────────────────────────────────────────── */}
      <div className="max-w-2xl mx-auto space-y-3">

        {/* View toggle */}
        <div className="flex gap-1 p-1 bg-slate-800 border border-slate-700 rounded-xl self-start w-fit">
          {VIEWS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => handleViewChange(key)}
              className={`px-5 py-1.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                view === key
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Category filter chips */}
        {!catsLoading && (
          <CategoryFilter
            categories={categories}
            selectedId={selectedCat}
            onSelect={setSelectedCat}
          />
        )}
      </div>

      {/* ── Feed ───────────────────────────────────────────────────────────── */}
      <Feed
        posts={posts}
        loading={loading}
        error={error}
        view={view}
        onDelete={view === 'mine' ? handleDelete : undefined}
        onNewPost={() => setShowCreate(true)}
      />

      {/* ── Floating compose button (mobile) ───────────────────────────────── */}
      <button
        onClick={() => setShowCreate(true)}
        className="
          fixed bottom-6 right-6 z-40
          w-14 h-14 rounded-full
          bg-blue-500 hover:bg-blue-400
          flex items-center justify-center
          text-white text-2xl leading-none
          shadow-lg shadow-blue-500/40
          transition-all duration-200 hover:scale-110 active:scale-95
          sm:hidden
        "
        title="New post"
      >
        +
      </button>

      {/* ── Create post modal ───────────────────────────────────────────────── */}
      {showCreate && (
        <CreatePost
          categories={categories}
          onSave={handleCreate}
          onClose={() => setShowCreate(false)}
        />
      )}
    </div>
  );
}
