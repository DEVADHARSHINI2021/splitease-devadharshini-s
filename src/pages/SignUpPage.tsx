import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Info, Mail, User, PlayCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { LogoMark } from '@/components/Logo';

const SAMPLE_CREDENTIALS = { email: 'demo@spliteasy.app', password: 'demo1234' };

function DemoNotice({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-control border border-brand-300 bg-brand-50 px-4 py-3 text-sm text-ink dark:border-brand-300/30 dark:bg-brand-400/10 dark:text-ink-inverse">
      <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:py-16">
      <header className="text-center">
        <span className="mx-auto flex w-fit items-center justify-center rounded-2xl bg-brand-700 p-3 shadow-sm">
          <LogoMark size={28} />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
          {subtitle}
        </p>
      </header>
      <div className="mt-6 space-y-5">{children}</div>
    </div>
  );
}

export function SampleCredentialsBox({ onContinue }: { onContinue: () => void }) {
  return (
    <div className="rounded-control border border-stone-200 bg-white p-5 dark:border-stone-700/60 dark:bg-surface-dark">
      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-brand-600 dark:text-brand-400">
        <Info className="h-3.5 w-3.5" /> Read-only sample credentials
      </p>
      <dl className="mt-2 space-y-1 font-mono text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-ink-soft dark:text-ink-muted">Email</dt>
          <dd className="text-ink dark:text-ink-inverse">{SAMPLE_CREDENTIALS.email}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-ink-soft dark:text-ink-muted">Password</dt>
          <dd className="text-ink dark:text-ink-inverse">{SAMPLE_CREDENTIALS.password}</dd>
        </div>
      </dl>
      <button
        onClick={onContinue}
        className="btn-primary mt-3 w-full min-h-[44px]"
      >
        <PlayCircle className="h-4 w-4" /> Continue with demo account
      </button>
    </div>
  );
}

export default function SignUpPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError('Please enter a display name.');
      return;
    }
    if (!email.trim()) {
      setError('Please enter an email address.');
      return;
    }
    signIn({ displayName: displayName.trim(), email: email.trim() });
    navigate('/group');
  };

  const continueAsDemo = () => {
    signIn({ displayName: 'Demo User', email: SAMPLE_CREDENTIALS.email });
    navigate('/group');
  };

  return (
    <AuthShell
      title="Create your demo account"
      subtitle="A demo sign-up screen for SplitEasy. No account is really created and no data leaves your browser."
    >
      <DemoNotice>
        <strong className="font-bold">Demo screen.</strong> This is not real
        authentication — nothing is sent or stored, and no real password should
        be used here.
      </DemoNotice>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div>
          <label htmlFor="signup-name" className="text-sm font-semibold">
            Display name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              id="signup-name"
              type="text"
              value={displayName}
              onChange={(e) => {
                setDisplayName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Aman"
              maxLength={30}
              className="input-base pl-10"
            />
          </div>
        </div>
        <div>
          <label htmlFor="signup-email" className="text-sm font-semibold">
            Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError('');
              }}
              placeholder="you@example.com"
              className="input-base pl-10"
            />
          </div>
          <p className="mt-1.5 text-xs text-ink-soft dark:text-ink-muted">
            Shown only on this device. Don&apos;t use a real password anywhere.
          </p>
        </div>
        <div>
          <label htmlFor="signup-password" className="text-sm font-semibold">
            Password (ignored)
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              id="signup-password"
              type="password"
              placeholder="Not stored or checked"
              disabled
              className="input-base cursor-not-allowed pl-10 opacity-60"
            />
          </div>
        </div>
        {error && <p className="text-sm font-medium text-red-700 dark:text-red-400">{error}</p>}
        <button type="submit" className="btn-primary w-full min-h-[44px] py-3">
          Create demo account
        </button>
      </form>

      <SampleCredentialsBox onContinue={continueAsDemo} />

      <p className="text-center text-sm text-ink-muted dark:text-ink-muted">
        Already have a demo account?{' '}
        <Link
          to="/login"
          className="font-semibold text-brand-700 hover:underline dark:text-brand-400"
        >
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
