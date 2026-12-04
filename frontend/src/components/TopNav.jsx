import { NavLink, Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Activity,
  Heart,
  History as HistoryIcon,
  User,
  Sun,
  Moon,
  LogOut,
  Languages,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

function TopNav() {
  const navigate = useNavigate();
  const { dark, toggle } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const guestRemaining = user?.isGuest ? Math.max(0, 1 - (user.guestChecksUsed || 0)) : null;

  const links = [
    { to: '/dashboard', label: t.nav.dashboard, Icon: LayoutDashboard },
    { to: '/check', label: t.nav.diabetes, Icon: Activity },
    { to: '/check-heart', label: t.nav.heart, Icon: Heart },
    { to: '/history', label: t.nav.history, Icon: HistoryIcon },
    { to: '/profile', label: t.nav.profile, Icon: User },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-vital-deep/95 backdrop-blur-md border-b border-white/10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
        <Link to="/dashboard" className="font-display text-lg font-semibold text-white tracking-tight shrink-0">
          Vital<span className="text-vital-coral">Check</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-body text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-white/15 text-white'
                    : 'text-white/65 hover:text-white hover:bg-white/10'
                }`
              }
            >
              <Icon size={14} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          {user?.isGuest && (
            <Link
              to="/signup"
              className={`hidden sm:inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
                guestRemaining > 0
                  ? 'bg-vital-teal/15 text-vital-teal border-vital-teal/30 hover:bg-vital-teal/25'
                  : 'bg-vital-coral/15 text-vital-coral border-vital-coral/30 hover:bg-vital-coral/25'
              }`}
            >
              Guest: {guestRemaining} left
            </Link>
          )}
          <button
            type="button"
            onClick={toggleLang}
            title="Switch language (English / Hindi)"
            className="flex items-center gap-1 text-white/75 hover:text-white font-mono text-[11px] font-semibold
                       bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg border border-white/10 transition-all"
          >
            <Languages size={13} />
            {lang.toUpperCase()}
          </button>

          <button
            type="button"
            onClick={toggle}
            title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20
                       border border-white/10 text-white/75 hover:text-white transition-all"
          >
            {dark ? <Sun size={15} className="text-vital-teal" /> : <Moon size={15} />}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title={t.nav.logout}
            className="flex items-center gap-1.5 text-white/75 hover:text-white font-body text-xs
                       bg-white/10 hover:bg-white/20 px-2.5 py-1.5 rounded-lg border border-white/10 transition-all"
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">{t.nav.logout}</span>
          </button>
        </div>
      </div>

      {/* Mobile horizontal nav bar */}
      <nav className="md:hidden flex items-center gap-1 px-3 pb-2 overflow-x-auto">
        {links.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-1 px-2.5 py-1 rounded-lg font-body text-[11px] font-medium whitespace-nowrap transition-all ${
                isActive ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white'
              }`
            }
          >
            <Icon size={12} />
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
}

export default TopNav;
