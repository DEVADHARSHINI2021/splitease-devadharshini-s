import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, PlayCircle, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { AuthShell, SampleCredentialsBox } from '@/pages/SignUpPage';

const SAMPLE_CREDENTIALS = { email: 'demo@spliteasy.app', password: 'demo1234' };

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    signIn({ displayName: 'Demo User', email: email.trim() });
    navigate('/group');
  };

  const continueAsDemo = () => {
    signIn({ displayName: 'Demo User', email: SAMPLE_CREDENTIALS.email });
    navigate('/group');
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to SplitEasy — a demo-only screen with no real authentication behind it."
    >
      <div className="flex items-start gap-2.5 rounded-control border border-brand-300 bg-brand-50 px-4 py-3 text-sm text-ink dark:border-brand-300/30 dark:bg-brand-400/10 dark:text-ink-inverse">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong className="font-bold">Demo screen.</strong> Any email works and
          nothing is verified, sent, or stored.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6">
        <div>
          <label htmlFor="login-email" className="text-sm font-semibold">
            Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              id="login-email"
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
        </div>
        <div>
          <label htmlFor="login-password" className="text-sm font-semibold">
            Password (ignored)
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
            <input
              id="login-password"
              type="password"
              placeholder="Not checked in this demo"
              disabled
              className="input-base cursor-not-allowed pl-10 opacity-60"
            />
          </div>
        </div>
        {error && <p className="text-sm font-medium text-red-700 dark:text-red-400">{error}</p>}
        <button type="submit" className="btn-primary w-full min-h-[44px] py-3">
          Log in
        </button>
        <p className="text-center text-xs text-ink-soft dark:text-ink-muted">
          No password reset exists here — this demo never stores passwords.
        </p>
      </form>

      <SampleCredentialsBox onContinue={continueAsDemo} />

      <p className="text-center text-sm text-ink-muted dark:text-ink-muted">
        New here?{' '}
        <Link
          to="/signup"
          className="font-semibold text-brand-700 hover:underline dark:text-brand-400"
        >
          Sign up
        </Link>
      </p>
    </AuthShell>
  );
}
