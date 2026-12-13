import { Link } from 'react-router-dom';
import { Scale, TrendingUp, TrendingDown, Minus, Users } from 'lucide-react';
import { useGroup, formatRupees, displayName } from '@/context/GroupContext';

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="card p-5">
      <p className="text-xs font-bold uppercase tracking-wide text-ink-soft dark:text-ink-muted">
        {label}
      </p>
      <p className="mt-1.5 text-2xl font-extrabold sm:text-3xl">{value}</p>
    </div>
  );
}

export default function BalancesPage() {
  const { people, expenses, total, equalShare, balances, loading, currentGroup } = useGroup();

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 text-center text-sm text-ink-muted dark:text-ink-muted sm:py-16">
        Loading balances…
      </div>
    );
  }

  if (people.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <div className="card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-600 dark:bg-[#211E1B] dark:text-brand-400">
            <Scale className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold">No group yet</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
            Add people on the Group page and balances will appear here.
          </p>
          <Link to="/group" className="btn-primary mt-6 min-h-[44px] px-6 py-3">
            Go to group setup
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Balances</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
          Each person&apos;s share is the total divided by the {people.length}{' '}
          {people.length === 1 ? 'member' : 'members'} of your group. Expenses shared with
          specific people count only for them.
        </p>
        {currentGroup && (
          <Link to={`/groups/${currentGroup.id}/settle-up`} className="btn-primary mt-4 min-h-[44px]">Settle Up</Link>
        )}
      </header>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatCard label="Total spent" value={formatRupees(total)} />
        <StatCard label="Average per member" value={formatRupees(equalShare)} />
        <StatCard label="Expenses logged" value={String(expenses.length)} />
      </div>

      <section className="card mt-6 p-5 sm:p-6">
        <h2 className="text-sm font-semibold">Per-person balance</h2>
        <p className="mt-1 text-xs text-ink-muted dark:text-ink-muted">
          Paid minus share. Positive means is owed; negative means owes.
        </p>
        <ul className="mt-4 space-y-2.5">
          {balances.map(({ person, paid, share, balance }) => {
            const owed = balance > 0.005;
            const owes = balance < -0.005;
            return (
              <li
                key={person.id}
                className="rounded-control border border-stone-200 p-4 transition hover:border-brand-500/50 dark:border-stone-700"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-ink dark:text-ink-inverse">
                    {displayName(person.name)}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded px-3 py-1 text-sm font-bold ${
                      owed
                        ? 'bg-brand-600 text-white'
                        : owes
                        ? 'bg-brand-100 text-brand-800 dark:bg-[#211E1B] dark:text-brand-400'
                        : 'bg-stone-100 text-ink dark:bg-[#211E1B] dark:text-ink-inverse'
                    }`}
                  >
                    {owed ? (
                      <TrendingUp className="h-3.5 w-3.5" />
                    ) : owes ? (
                      <TrendingDown className="h-3.5 w-3.5" />
                    ) : (
                      <Minus className="h-3.5 w-3.5" />
                    )}
                    {owed
                      ? `is owed ${formatRupees(balance)}`
                      : owes
                      ? `owes ${formatRupees(Math.abs(balance))}`
                      : 'settled up'}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-ink-muted dark:text-ink-muted">
                  Paid {formatRupees(paid)} · Share {formatRupees(share)}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="mt-4 flex items-center justify-center gap-2 rounded-control bg-canvas-light px-4 py-3 text-xs text-ink-muted dark:bg-[#211E1B] dark:text-ink-muted">
        <Users className="h-3.5 w-3.5 shrink-0" />
        Amounts may show up to 2 decimals when a bill splits into paise.
      </div>
    </div>
  );
}
