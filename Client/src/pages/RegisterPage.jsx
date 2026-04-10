import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STEPS = ['Account', 'Personal', 'Security'];

export default function RegisterPage() {
  const { register } = useAuth();
  const [step,    setStep]    = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPw,  setShowPw]  = useState(false);
  const [form,    setForm]    = useState({
    username: '', name: '', email: '', password: '', confirm: '',
  });

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const validateStep = () => {
    if (step === 0) {
      if (form.username.length < 3) { toast.error('Username must be at least 3 characters'); return false; }
      if (!/^[a-zA-Z0-9_]+$/.test(form.username)) { toast.error('Username: letters, numbers, underscores only'); return false; }
    }
    if (step === 1) {
      if (form.name.trim().length < 2)  { toast.error('Name must be at least 2 characters'); return false; }
      if (!form.email.includes('@'))     { toast.error('Enter a valid email address'); return false; }
    }
    if (step === 2) {
      if (form.password.length < 6)     { toast.error('Password must be at least 6 characters'); return false; }
      if (form.password !== form.confirm){ toast.error('Passwords do not match'); return false; }
    }
    return true;
  };

  const handleNext = (e) => {
    e.preventDefault();
    if (!validateStep()) return;
    if (step < 2) { setStep((s) => s + 1); return; }
    handleSubmit();
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await register(form.username, form.name, form.email, form.password);
      toast.success('Welcome to LifeSync! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="pointer-events-none fixed top-0 left-0 w-full h-full overflow-hidden">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 rounded-full bg-blue-600/5 blur-3xl" />
        <div className="absolute bottom-1/3 left-1/4 w-80 h-80 rounded-full bg-purple-600/5 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-3xl mx-auto mb-4 shadow-2xl shadow-blue-500/30">
            ⚡
          </div>
          <h1 className="text-3xl font-bold text-white">Create account</h1>
          <p className="text-slate-400 mt-1.5">Start your personal development journey</p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-6 px-1">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2 flex-1">
              <div className="flex items-center gap-2 flex-shrink-0">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i < step  ? 'bg-blue-500 text-white' :
                  i === step ? 'bg-blue-500/20 text-blue-400 ring-2 ring-blue-500' :
                               'bg-slate-800 text-slate-600'
                }`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${i === step ? 'text-slate-300' : 'text-slate-600'}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px transition-colors ${i < step ? 'bg-blue-500' : 'bg-slate-800'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Form card */}
        <div className="card p-8">
          <form onSubmit={handleNext} className="space-y-5">

            {/* Step 0 — Username */}
            {step === 0 && (
              <div>
                <label className="label">Choose a username</label>
                <input
                  type="text"
                  className="input"
                  placeholder="john_doe"
                  value={form.username}
                  onChange={set('username')}
                  required
                  autoFocus
                  minLength={3}
                  maxLength={50}
                />
                <p className="text-xs text-slate-600 mt-1.5">Letters, numbers, underscores only. Min 3 characters.</p>
              </div>
            )}

            {/* Step 1 — Name + Email */}
            {step === 1 && (
              <>
                <div>
                  <label className="label">Full name</label>
                  <input
                    type="text"
                    className="input"
                    placeholder="John Doe"
                    value={form.name}
                    onChange={set('name')}
                    required
                    autoFocus
                    minLength={2}
                  />
                </div>
                <div>
                  <label className="label">Email address</label>
                  <input
                    type="email"
                    className="input"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={set('email')}
                    required
                    autoComplete="email"
                  />
                </div>
              </>
            )}

            {/* Step 2 — Password */}
            {step === 2 && (
              <>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'}
                      className="input pr-11"
                      placeholder="Min 6 characters"
                      value={form.password}
                      onChange={set('password')}
                      required
                      autoFocus
                      minLength={6}
                      autoComplete="new-password"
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
                  {/* Strength bar */}
                  {form.password && (
                    <div className="mt-2 h-1 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          form.password.length >= 12 ? 'w-full bg-emerald-500' :
                          form.password.length >= 8  ? 'w-2/3 bg-amber-500'   :
                                                        'w-1/3 bg-rose-500'
                        }`}
                      />
                    </div>
                  )}
                </div>
                <div>
                  <label className="label">Confirm password</label>
                  <input
                    type={showPw ? 'text' : 'password'}
                    className={`input ${
                      form.confirm && form.confirm !== form.password ? 'border-rose-500/50 focus:ring-rose-500' : ''
                    }`}
                    placeholder="Repeat password"
                    value={form.confirm}
                    onChange={set('confirm')}
                    required
                    autoComplete="new-password"
                  />
                  {form.confirm && form.confirm !== form.password && (
                    <p className="text-xs text-rose-400 mt-1">Passwords don't match</p>
                  )}
                </div>
              </>
            )}

            <div className="flex gap-3 pt-1">
              {step > 0 && (
                <button
                  type="button"
                  onClick={() => setStep((s) => s - 1)}
                  className="btn-secondary flex-none px-4"
                >
                  ←
                </button>
              )}
              <button type="submit" disabled={loading} className="btn-primary flex-1">
                {loading
                  ? <span className="flex items-center gap-2 justify-center">
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Creating…
                    </span>
                  : step < 2 ? 'Continue →' : 'Create Account'
                }
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-slate-500 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
