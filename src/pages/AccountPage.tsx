import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Users, ReceiptText, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useGroup } from '@/context/GroupContext';
import { LogoMark } from '@/components/Logo';

export default function AccountPage() {
  const { user, signOut } = useAuth();
  const { people, expenses } = useGroup();
  const navigate = useNavigate();

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
        <div className="card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-700 dark:bg-[#211E1B] dark:text-brand-400">
            <Users className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold">No demo session</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
            You are not in a demo session. All expense features work without
            logging in — a session only adds a name in the corner.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/login" className="btn-primary min-h-[44px]">
              Log in
            </Link>
            <Link to="/group" className="btn-secondary min-h-[44px]">
              Keep going without
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <header className="text-center">
        <span className="mx-auto flex w-fit items-center justify-center rounded-2xl bg-brand-700 p-3 shadow-sm">
          <LogoMark size={28} />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
          Your account
        </h1>
      </header>

      <div className="card mt-6 flex flex-col items-center gap-3 p-6 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-700 text-xl font-bold text-white">
          {user.displayName.trim().charAt(0).toUpperCase() || 'D'}
        </span>
        <div>
          <p className="text-lg font-bold text-ink dark:text-ink-inverse">{user.displayName}</p>
          <p className="text-sm text-ink-soft dark:text-ink-muted">{user.email}</p>
        </div>
        <span className="rounded bg-brand-400 px-3 py-1 text-xs font-bold uppercase tracking-wide text-ink">
          Demo session — not a real account
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="card p-4 text-center">
          <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-soft dark:text-ink-muted">
            <Users className="h-3.5 w-3.5" /> People
          </p>
          <p className="mt-1 text-2xl font-extrabold">{people.length}</p>
        </div>
        <div className="card p-4 text-center">
          <p className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-soft dark:text-ink-muted">
            <ReceiptText className="h-3.5 w-3.5" /> Expenses
          </p>
          <p className="mt-1 text-2xl font-extrabold">{expenses.length}</p>
        </div>
      </div>

      <div className="mt-4 flex items-start gap-2.5 rounded-control border border-brand-300 bg-brand-50 px-4 py-3 text-sm text-ink dark:border-brand-300/30 dark:bg-brand-400/10 dark:text-ink-inverse">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          This session lives only in browser memory. Exiting the demo clears it —
          your group and expenses stay either way.
        </p>
      </div>

      <button
        onClick={() => {
          signOut();
          navigate('/');
        }}
        className="btn-secondary mt-4 w-full min-h-[44px] py-3 hover:border-red-400 hover:text-red-700 dark:hover:border-red-400 dark:hover:text-red-400"
      >
        <LogOut className="h-4 w-4" /> Exit demo
      </button>
    </div>
  );
}
