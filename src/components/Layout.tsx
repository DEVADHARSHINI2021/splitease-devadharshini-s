import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon, LogOut, CircleUser, ChevronDown } from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { Logo } from '@/components/Logo';

export const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/group', label: 'Group' },
  { to: '/add-expense', label: 'Add Expense' },
  { to: '/expenses', label: 'Expenses' },
  { to: '/balances', label: 'Balances' },
  { to: '/use-cases', label: 'Use Cases' },
  { to: '/faq', label: 'FAQ' },
];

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

function ProfileMenu() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  if (!user) {
    return (
      <div className="hidden items-center gap-2 sm:flex">
        <Link
          to="/login"
          className="rounded-control px-3 py-2 text-sm font-semibold text-ink-muted transition hover:text-brand-600 dark:text-ink-inverse dark:hover:text-brand-400"
        >
          Log in
        </Link>
        <Link to="/signup" className="btn-primary">
          Sign up
        </Link>
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex min-h-[40px] items-center gap-2 rounded-control border border-stone-300 bg-white px-2.5 py-1.5 text-sm font-semibold text-ink transition hover:border-brand-600 dark:border-stone-600 dark:bg-surface-dark dark:text-ink-inverse dark:hover:border-brand-400"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
          {user.displayName.trim().charAt(0).toUpperCase() || 'D'}
        </span>
        <span className="hidden max-w-[8rem] truncate md:inline">{user.displayName}</span>
        <ChevronDown className={`h-3.5 w-3.5 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-56 rounded-card border border-stone-200 bg-surface-light p-1.5 shadow-lg dark:border-stone-700 dark:bg-surface-dark"
        >
          <div className="border-b border-stone-100 px-3 py-2 dark:border-stone-700">
            <p className="truncate text-sm font-semibold text-ink dark:text-ink-inverse">
              {user.displayName}
            </p>
            <p className="truncate text-xs text-ink-soft dark:text-ink-muted">{user.email}</p>
            <span className="mt-1.5 inline-block rounded bg-brand-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-700 dark:bg-brand-400/15 dark:text-brand-400">
              Demo session
            </span>
          </div>
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false);
              navigate('/account');
            }}
            className="mt-1 flex w-full items-center gap-2 rounded-control px-3 py-2.5 text-sm text-ink transition hover:bg-brand-50 dark:text-ink-inverse dark:hover:bg-[#211E1B]"
          >
            <CircleUser className="h-4 w-4" /> Account
          </button>
          <button
            role="menuitem"
            onClick={() => {
              setOpen(false);
              signOut();
            }}
            className="flex w-full items-center gap-2 rounded-control px-3 py-2.5 text-sm text-ink transition hover:bg-brand-50 dark:text-ink-inverse dark:hover:bg-[#211E1B]"
          >
            <LogOut className="h-4 w-4" /> Exit demo
          </button>
        </div>
      )}
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const { user } = useAuth();
  return (
    <div className="lg:hidden">
      <nav
        className="space-y-1 border-t border-stone-200 bg-canvas-light px-4 py-3 dark:border-stone-700 dark:bg-canvas-dark"
        aria-label="Mobile"
      >
        {navLinks.map((link) => (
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
        {!user && (
          <div className="flex gap-2 pt-2">
            <Link to="/login" onClick={onClose} className="btn-secondary flex-1">
              Log in
            </Link>
            <Link to="/signup" onClick={onClose} className="btn-primary flex-1">
              Sign up
            </Link>
          </div>
        )}
      </nav>
    </div>
  );
}

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-canvas-light text-ink transition-colors dark:bg-canvas-dark dark:text-ink-inverse">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-canvas-light/95 backdrop-blur dark:border-stone-700/60 dark:bg-canvas-dark/95">
        <div className="mx-auto flex max-w-shell items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link to="/" aria-label="SplitEasy home" className="shrink-0">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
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
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ProfileMenu />
            <button
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label="Toggle navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-control border border-stone-300 bg-white text-ink-muted transition hover:border-brand-600 lg:hidden dark:border-stone-600 dark:bg-surface-dark dark:text-ink-inverse"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-stone-200 bg-white dark:border-stone-700/60 dark:bg-[#211E1B]">
        <div className="mx-auto flex max-w-shell flex-col items-center gap-5 px-4 py-8 sm:flex-row sm:justify-between sm:px-6">
          <Logo variant="mono" />
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm" aria-label="Footer">
            {navLinks.slice(5).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="font-medium text-ink-muted transition hover:text-brand-600 dark:text-ink-muted dark:hover:text-brand-400"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/account"
              className="font-medium text-ink-muted transition hover:text-brand-600 dark:hover:text-brand-400"
            >
              Account
            </Link>
          </nav>
          <p className="text-xs text-ink-soft dark:text-ink-muted">
            Demo only — data lives in your browser.
          </p>
        </div>
      </footer>
    </div>
  );
}
