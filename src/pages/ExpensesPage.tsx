import { Link } from 'react-router-dom';
import { ReceiptText, Users } from 'lucide-react';
import { useGroup, formatRupees, displayName } from '@/context/GroupContext';

export default function ExpensesPage() {
  const { expenses, people, loading } = useGroup();

  const nameOf = (id: string) =>
    displayName(people.find((p) => p.id === id)?.name ?? 'Unknown');

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Expenses</h1>
          <p className="mt-2 text-sm text-ink-muted dark:text-ink-muted sm:text-base">
            {expenses.length === 0
              ? 'Nothing logged yet.'
              : `${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'} logged.`}
          </p>
        </div>
        <Link to="/add-expense" className="btn-primary min-h-[44px]">
          Add expense
        </Link>
      </header>

      {loading ? (
        <p className="card mt-8 p-8 text-center text-sm text-ink-muted dark:text-ink-muted">
          Loading expenses…
        </p>
      ) : expenses.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-600 dark:bg-[#211E1B] dark:text-brand-400">
            <ReceiptText className="h-6 w-6" />
          </span>
          <h2 className="mt-4 text-lg font-bold">Your expense list is empty</h2>
          <p className="mx-auto mt-1.5 max-w-xs text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
            Log your first expense and totals and balances will appear automatically.
          </p>
          <Link to="/add-expense" className="btn-primary mt-5 min-h-[44px]">
            Add your first expense
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-2.5">
          {expenses.map((expense) => (
            <li key={expense.id}>
            <Link
                    to={`/expenses/${expense.id}`}
              className="card flex cursor-pointer items-center gap-3 p-4 transition hover:border-brand-500/50"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brand-50 text-brand-600 dark:bg-[#211E1B] dark:text-brand-400">
                <ReceiptText className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-ink dark:text-ink-inverse">
                  {expense.description}
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-ink-muted dark:text-ink-muted">
                  <span>
                    {formatRupees(expense.amount)} paid by {nameOf(expense.paidById)}
                  </span>
                  {expense.date && (
                    <span>
                      ·{' '}
                      {new Date(expense.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                  {expense.sharedWithIds && expense.sharedWithIds.length > 0 && (
                    <span className="inline-flex items-center rounded bg-brand-50 px-2 py-0.5 font-semibold text-brand-700 dark:bg-[#211E1B] dark:text-brand-400">
                      <Users className="h-3 w-3" />
                      {expense.sharedWithIds.length === 1
                        ? nameOf(expense.sharedWithIds[0])
                        : `${expense.sharedWithIds.length} people`}
                    </span>
                  )}
                </p>
              </div>
              <p className="shrink-0 text-base font-bold text-ink dark:text-ink-inverse">
                {formatRupees(expense.amount)}
              </p>
            </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
                    
