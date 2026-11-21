import { Link } from 'react-router-dom';
import { Trash2, ReceiptText, Users, Plus } from 'lucide-react';
import { useGroup, formatRupees } from '@/context/GroupContext';

export default function ExpensesPage() {
  const { expenses, deleteExpense, people } = useGroup();

  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? 'Unknown';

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
          <Plus className="h-4 w-4" /> Add expense
        </Link>
      </header>

      {expenses.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-700 dark:bg-[#211E1B] dark:text-brand-400">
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
          {expenses.map((expense) => {
            const isSelective =
              expense.sharedWithIds && expense.sharedWithIds.length > 0;
            return (
              <li
                key={expense.id}
                className="card flex items-center gap-3 p-4 transition hover:border-brand-400 dark:hover:border-brand-500/50"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-brand-50 text-brand-700 dark:bg-[#211E1B] dark:text-brand-400">
                  <ReceiptText className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink dark:text-ink-inverse">
                    {expense.description}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-ink-soft dark:text-ink-muted">
                    <span>
                      {formatRupees(expense.amount)} paid by {nameOf(expense.paidById)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-brand-100 px-2 py-0.5 font-semibold text-ink dark:bg-brand-400/15 dark:text-brand-400">
                      <Users className="h-3 w-3" />
                      {isSelective
                        ? expense.sharedWithIds!.length === 1
                          ? nameOf(expense.sharedWithIds![0])
                          : `${expense.sharedWithIds!.length} people`
                        : 'everyone'}
                    </span>
                  </p>
                </div>
                <p className="shrink-0 text-base font-bold text-ink dark:text-ink-inverse">
                  {formatRupees(expense.amount)}
                </p>
                <button
                  onClick={() => deleteExpense(expense.id)}
                  aria-label={`Delete ${expense.description}`}
                  className="shrink-0 rounded-control p-2 text-ink-soft transition hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
