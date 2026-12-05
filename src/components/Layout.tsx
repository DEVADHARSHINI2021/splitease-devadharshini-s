import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogOut } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { displayName, useGroup } from '@/context/GroupContext';
import { Logo } from '@/components/Logo';

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/use-cases', label: 'Use Cases' },
  { to: '/faq', label: 'FAQ' },
];

const privateLinks = [
  { to: '/group', label: 'Groups' },
  { to: '/add-expense', label: 'Add Expense' },
  { to: '/expenses', label: 'Expenses' },
  { to: '/balances', label: 'Balances' },
];

const navLinks = [...publicLinks, ...privateLinks];

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';
  return (
    <button
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="flex h-10 w-10 items-center justify-center rounded-control border border-stone-300 bg-white text-ink-muted transition hover:border-brand-600 hover:text-brand-600 dark:border-stone-600 dark:bg-surface-dark dark:text-ink-inverse dark:hover:border-brand-400 dark:hover:text-brand-400"
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
}

function AuthArea({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link
          to="/login"
          onClick={onNavigate}
          className="rounded-control px-3 py-2 text-sm font-semibold text-ink-muted transition hover:text-brand-600 dark:text-ink-muted dark:hover:text-brand-400"
        >
          Log in
        </Link>
        <Link to="/signup" onClick={onNavigate} className="btn-primary">
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="hidden max-w-[8rem] truncate text-sm font-semibold text-ink dark:text-ink-inverse md:inline">
        {displayName(user.name)}
      </span>
      <button
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="btn-secondary min-h-[40px] px-3 py-1.5 text-sm"
      >
        <LogOut className="h-4 w-4" /> Log out
      </button>
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  const links = user ? navLinks : publicLinks;
  return (
    <div className="lg:hidden">
      <nav
        className="space-y-1 border-t border-stone-200 bg-canvas-light px-4 py-3 dark:border-stone-700 dark:bg-canvas-dark"
        aria-label="Mobile"
      >
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onClose}
            className={({ isActive }) =>
              `block rounded-control px-3 py-3 text-sm font-semibold transition ${
                isActive
                  ? 'bg-brand-600 text-white'
                  : 'text-ink hover:bg-brand-50 dark:text-ink-inverse dark:hover:bg-[#211E1B]'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
        <div className="pt-2">
          <AuthArea onNavigate={onClose} />
        </div>
      </nav>
    </div>
  );
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const { error } = useGroup();
  const links = user ? navLinks : publicLinks;

  return (
    <div className="flex min-h-screen flex-col bg-canvas-light text-ink transition-colors dark:bg-canvas-dark dark:text-ink-inverse">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-canvas-light/95 backdrop-blur dark:border-stone-700/60 dark:bg-canvas-dark/95">
        <div className="mx-auto flex max-w-shell items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="SplitEasy home" className="shrink-0">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-control px-3 py-2 text-sm font-semibold transition ${
                    isActive
                      ? 'bg-brand-600 text-white'
                      : 'text-ink-muted hover:bg-brand-50 hover:text-brand-600 dark:text-ink-inverse dark:hover:bg-[#211E1B] dark:hover:text-brand-400'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <ThemeToggle />
            <AuthArea />
          </div>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-control border border-stone-300 bg-white text-ink-muted transition hover:border-brand-600 lg:hidden dark:border-stone-600 dark:bg-surface-dark dark:text-ink-inverse"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
      </header>

      {error && (
        <div
          role="alert"
          className="border-b border-red-200 bg-red-50 px-4 py-2.5 text-center text-sm font-medium text-red-800 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 bg-white dark:border-stone-700/60 dark:bg-[#211E1B]">
        <div className="mx-auto flex max-w-shell flex-col items-center gap-5 px-4 py-8 sm:flex-row sm:justify-between sm:px-6">
          <Logo />
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm" aria-label="Footer">
            <Link
              to="/use-cases"
              className="font-medium text-ink-muted transition hover:text-brand-600 dark:hover:text-brand-400"
            >
              Use Cases
            </Link>
            <Link
              to="/faq"
              className="font-medium text-ink-muted transition hover:text-brand-600 dark:hover:text-brand-400"
            >
              FAQ
            </Link>
            <Link
              to="/"
              className="font-medium text-ink-muted transition hover:text-brand-600 dark:hover:text-brand-400"
            >
              Home
            </Link>
          </nav>
          <p className="text-xs text-ink-muted dark:text-ink-muted">
            © {new Date().getFullYear()} SplitEasy
          </p>
        </div>
      </footer>
    </div>
  );
}
