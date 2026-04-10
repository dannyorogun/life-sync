import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/': { title: 'Dashboard', subtitle: "Today's overview" },
  '/category/Mental': { title: 'Mental', subtitle: 'Reading, learning & focus' },
  '/category/Spiritual': { title: 'Spiritual', subtitle: 'Prayer, meditation & reflection' },
  '/category/Physical': { title: 'Physical', subtitle: 'Exercise, nutrition & recovery' },
  '/profile': { title: 'Profile', subtitle: 'Your account settings' },
};

export default function Navbar({ onMenuClick }) {
  const location = useLocation();
  const { title, subtitle } = pageTitles[location.pathname] || { title: 'LifeSync', subtitle: '' };
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <header className="sticky top-0 z-10 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/60 px-4 sm:px-6 lg:px-8 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div>
            <h2 className="text-xl font-bold text-white">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 hidden sm:block">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-500 hidden md:block">{today}</span>
        </div>
      </div>
    </header>
  );
}
