import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const PILLARS = [
  { icon: '🧠', label: 'Mental',   sub: '7 habits' },
  { icon: '✨', label: 'Spiritual', sub: '7 habits' },
  { icon: '💪', label: 'Physical',  sub: '7 habits' },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [form,    setForm]    = useState({ login: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.login, form.password);
      toast.success('Welcome back!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      {/* Background blobs */}
      <div className="pointer-events-none fixed top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-blue-600/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-purple-600/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-3xl mx-auto mb-4 shadow-2xl shadow-blue-500/30">
            ⚡
          </div>
          <h1 className="text-3xl font-bold text-white">LifeSync</h1>
          <p className="text-slate-400 mt-1.5">Sign in to continue your journey</p>
        </div>

        {/* Form card */}
        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email or Username</label>
              <input
                type="text"
                className="input"
                placeholder="you@example.com or john_doe"
                value={form.login}
                onChange={set('login')}
                required
                autoComplete="username"
                autoFocus
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  className="input pr-11"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  tabIndex={-1}
                >
                  {showPw ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-1">
              {loading
                ? <span className="flex items-center gap-2 justify-center">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </span>
                : 'Sign In'
              }
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-800" />
            </div>
            <div className="relative flex justify-center">
              <span className="px-3 text-xs text-slate-600 bg-slate-900">New to LifeSync?</span>
            </div>
          </div>

          <Link to="/register" className="btn-secondary w-full text-center block">
            Create an account
          </Link>
        </div>

        {/* Pillars preview */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {PILLARS.map(({ icon, label, sub }) => (
            <div key={label} className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-slate-900/60 border border-slate-800">
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-semibold text-slate-300">{label}</span>
              <span className="text-xs text-slate-600">{sub}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
