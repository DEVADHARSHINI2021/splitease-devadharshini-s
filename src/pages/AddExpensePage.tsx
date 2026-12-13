import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  IndianRupee,
  Users,
  AlertCircle,
  Pencil,
  Trash2,
  X,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import {
  useGroup,
  formatRupees,
  displayName,
} from '@/context/GroupContext';
import type { Expense } from '@/context/GroupContext';

const inputClasses = 'input-base';

function ExpenseForm({
  editing,
  onDone,
}: {
  editing: Expense | null;
  onDone: () => void;
}) {
  const { people, addExpense, updateExpense } = useGroup();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidById, setPaidById] = useState('');
  const [sharedWithIds, setSharedWithIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (editing) {
      setDescription(editing.description);
      setAmount(String(editing.amount));
      setPaidById(editing.paidById);
      setSharedWithIds(editing.sharedWithIds ?? []);
      setError('');
    }
  }, [editing]);

  const canUseForm = people.length >= 2;

  const toggleShared = (id: string) => {
    setSharedWithIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const reset = () => {
    setDescription('');
    setAmount('');
    setPaidById('');
    setSharedWithIds([]);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amountNum = parseFloat(amount);
    if (!description.trim()) {
      setError('Please add a description.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum < 1) {
      setError('Please enter an amount of at least 1.');
      return;
    }
    if (!paidById) {
      setError('Please choose who paid.');
      return;
    }
    setBusy(true);
    try {
      const sharedWith = sharedWithIds.length > 0 ? sharedWithIds : null;
      if (editing) {
        await updateExpense(editing.id, description, amountNum, paidById, sharedWith);
        onDone();
      } else {
        await addExpense(description, amountNum, paidById, sharedWith);
        reset();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the expense.');
    } finally {
      setBusy(false);
    }
  };

  if (!canUseForm) {
    return (
      <div className="card p-8 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-600 dark:bg-[#211E1B] dark:text-brand-400">
          <Users className="h-6 w-6" />
        </span>
        <h2 className="mt-4 text-lg font-bold">Add people first</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
          Splitting needs at least 2 people. Add them on the Group page to start
          adding expenses.
        </p>
        <Link to="/group" className="btn-primary mt-6 min-h-[44px] px-6 py-3">
          Go to group setup
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-5 p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">
          {editing ? 'Edit expense' : 'Add an expense'}
        </h2>
        {editing && (
          <button
            type="button"
            onClick={onDone}
            aria-label="Cancel editing"
            className="rounded-control p-1.5 text-ink-soft transition hover:text-ink dark:hover:text-ink-inverse"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div>
        <label htmlFor="description" className="text-sm font-semibold">
          Description
        </label>
        <input
          id="description"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Dinner at Maggi Point"
          maxLength={60}
          className={`${inputClasses} mt-1.5`}
        />
      </div>

      <div>
        <label htmlFor="amount" className="text-sm font-semibold">
          Amount
        </label>
        <div className="relative mt-1.5">
          <IndianRupee className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" />
          <input
            id="amount"
            type="number"
            inputMode="decimal"
            min="1"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className={`${inputClasses} pl-10`}
          />
        </div>
      </div>

      <div>
        <label htmlFor="paid-by" className="text-sm font-semibold">
          Paid by
        </label>
        <select
          id="paid-by"
          value={paidById}
          onChange={(e) => setPaidById(e.target.value)}
          className={`${inputClasses} mt-1.5`}
        >
          <option value="">Choose a person…</option>
          {people.map((person) => (
            <option key={person.id} value={person.id}>
              {displayName(person.name)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">Shared by</span>
          {sharedWithIds.length > 0 && (
            <button
              type="button"
              onClick={() => setSharedWithIds([])}
              className="text-xs font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Reset to everyone
            </button>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {people.map((person) => {
            const selected = sharedWithIds.includes(person.id);
            return (
              <button
                key={person.id}
                type="button"
                onClick={() => toggleShared(person.id)}
                aria-pressed={selected}
                className={`min-h-[36px] rounded-control border px-3.5 py-1.5 text-sm font-semibold transition ${
                  selected
                    ? 'border-brand-600 bg-brand-600 text-white'
                    : 'border-stone-300 bg-white text-ink-muted hover:border-brand-500 hover:text-brand-600 dark:border-stone-600 dark:bg-surface-dark dark:text-ink-inverse dark:hover:border-brand-400'
                }`}
              >
                {displayName(person.name)}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-ink-soft dark:text-ink-muted">
          {sharedWithIds.length === 0
            ? 'No selection — this expense will split equally among everyone.'
            : `Splits equally among the ${sharedWithIds.length} selected ${
                sharedWithIds.length === 1 ? 'person' : 'people'
              }.`}
        </p>
      </div>

      {error && (
        <p className="flex items-center gap-1.5 text-sm font-medium text-red-700 dark:text-red-400">
          <AlertCircle className="h-4 w-4" /> {error}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn-primary w-full min-h-[44px] py-3">
        {busy ? 'Saving…' : editing ? 'Save changes' : 'Add expense'}
      </button>
    </form>
  );
}

function ExpenseRow({
  expense,
  onEdit,
  busy,
}: {
  expense: Expense;
  onEdit: () => void;
  busy: boolean;
}) {
  const { people, deleteExpense } = useGroup();
  const nameOf = (id: string) =>
    displayName(people.find((p) => p.id === id)?.name ?? 'Unknown');

  const dateLabel = expense.date
    ? new Date(expense.date).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <li className="card flex items-center gap-3 p-4 transition hover:border-brand-500/50">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink dark:text-ink-inverse">
          {expense.description}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-ink-muted dark:text-ink-muted">
          <span>
            {formatRupees(expense.amount)} paid by {nameOf(expense.paidById)}
          </span>
          {dateLabel && <span>· {dateLabel}</span>}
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
      <div className="flex shrink-0 items-center gap-1">
        <button
          onClick={onEdit}
          aria-label={`Edit ${expense.description}`}
          className="rounded-control p-2 text-ink-soft transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-[#211E1B] dark:hover:text-brand-400"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          onClick={() => deleteExpense(expense.id)}
          disabled={busy}
          aria-label={`Delete ${expense.description}`}
          className="rounded-control p-2 text-ink-soft transition hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:hover:bg-red-500/10 dark:hover:text-red-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

function Totals() {
  const { total, equalShare, people } = useGroup();
  return (
    <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <div className="card p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-soft dark:text-ink-muted">
          Total spent
        </p>
        <p className="mt-1.5 text-2xl font-extrabold sm:text-3xl">{formatRupees(total)}</p>
      </div>
      <div className="card p-5">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-soft dark:text-ink-muted">
          Share per person
        </p>
        <p className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
          {formatRupees(equalShare)}
        </p>
      </div>
      <div className="card col-span-2 p-5 sm:col-span-1">
        <p className="text-xs font-bold uppercase tracking-wide text-ink-soft dark:text-ink-muted">
          People
        </p>
        <p className="mt-1.5 text-2xl font-extrabold sm:text-3xl">{people.length}</p>
      </div>
    </section>
  );
}

function BalanceList() {
  const { balances } = useGroup();
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="text-sm font-semibold">Balances</h2>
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
  );
}

export default function AddExpensePage() {
  const { expenses, loading, currentGroup, error } = useGroup();
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = expenses.find((e) => e.id === editingId) ?? null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Expenses</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
          Log what the group spent — it splits equally among everyone unless you
          pick specific people.
        </p>
      </header>

      <div className="mt-8 space-y-6">
        {loading ? (
          <p role="status" className="card p-5 text-sm">Loading group…</p>
        ) : error ? (
          <p className="card p-5 text-sm">Refresh to reload your group before editing expenses.</p>
        ) : <ExpenseForm key={currentGroup?.id} editing={editing} onDone={() => setEditingId(null)} />}

        <section>
          <h2 className="text-lg font-bold">
            All expenses
            <span className="ml-2 text-sm font-semibold text-ink-soft dark:text-ink-muted">
              {expenses.length === 0
                ? ''
                : `(${expenses.length} ${expenses.length === 1 ? 'expense' : 'expenses'})`}
            </span>
          </h2>
          {loading ? (
            <p className="card mt-3 p-8 text-center text-sm text-ink-muted dark:text-ink-muted">
              Loading expenses…
            </p>
          ) : expenses.length === 0 ? (
            <div className="card mt-3 p-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-600 dark:bg-[#211E1B] dark:text-brand-400">
                <Users className="h-6 w-6" />
              </span>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
                No expenses yet. Log your first one above and totals and balances
                will appear automatically.
              </p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {expenses.map((expense) => (
                <ExpenseRow
                  key={expense.id}
                  expense={expense}
                  busy={false}
                  onEdit={() => {
                    setEditingId(expense.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                />
              ))}
            </ul>
          )}
        </section>

        {!loading && !error && <><Totals /><BalanceList /></>}

        <p className="text-center text-xs text-ink-muted dark:text-ink-muted">
          See the same data on the{' '}
          <Link
            to="/expenses"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Expenses
          </Link>{' '}
          and{' '}
          <Link
            to="/balances"
            className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
          >
            Balances
          </Link>{' '}
          pages.
        </p>
      </div>
    </div>
  );
}
