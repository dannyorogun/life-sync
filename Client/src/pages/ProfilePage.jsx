import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.patch('/auth/me', { name });
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const joinDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : 'Unknown';

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Avatar section */}
      <div className="card p-6 text-center">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-4xl font-bold text-white mx-auto shadow-2xl shadow-blue-500/30">
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <h2 className="text-2xl font-bold text-white mt-4">{user?.name}</h2>
        <p className="text-slate-400">{user?.email}</p>
        <p className="text-xs text-slate-600 mt-1">Member since {joinDate}</p>
      </div>

      {/* Edit profile */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Edit Profile</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Display Name</label>
            <input
              type="text"
              className="input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              minLength={2}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
            <input
              type="email"
              className="input opacity-60 cursor-not-allowed"
              value={user?.email || ''}
              disabled
            />
            <p className="text-xs text-slate-600 mt-1">Email cannot be changed</p>
          </div>
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Pillars summary */}
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Your Three Pillars</h3>
        <div className="space-y-3">
          {[
            { name: 'Mental', icon: '🧠', habits: 7, desc: 'Reading, Learning, Focus, Journaling, Puzzles, Languages, Podcasts', color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { name: 'Spiritual', icon: '✨', habits: 7, desc: 'Prayer, Meditation, Nature, Gratitude, Scripture, Fasting, Kindness', color: 'text-purple-400', bg: 'bg-purple-500/10' },
            { name: 'Physical', icon: '💪', habits: 7, desc: 'Cardio, Strength, Stretching, Calories, Hydration, Sleep, Recovery', color: 'text-green-400', bg: 'bg-green-500/10' },
          ].map((pillar) => (
            <div key={pillar.name} className={`flex items-start gap-4 p-4 rounded-xl ${pillar.bg}`}>
              <span className="text-2xl mt-0.5">{pillar.icon}</span>
              <div>
                <div className={`font-semibold ${pillar.color}`}>{pillar.name} — {pillar.habits} Habits</div>
                <p className="text-xs text-slate-500 mt-0.5">{pillar.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Danger zone */}
      <div className="card p-6 border border-rose-500/20">
        <h3 className="text-lg font-semibold text-white mb-1">Account</h3>
        <p className="text-sm text-slate-400 mb-4">Manage your session</p>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-colors"
        >
          🚪 Sign Out
        </button>
      </div>
    </div>
  );
}
