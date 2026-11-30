import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useGroup, formatRupees, displayName } from '@/context/GroupContext';

export default function ExpenseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { expenses, people, loading, deleteExpense } = useGroup();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const expense = expenses.find((e) => e.id === id);
  const nameOf = (pid: string) =>
    displayName(people.find((p) => p.id === pid)?.name ?? 'Unknown');

  if (loading) {
    return <p className="mx-auto max-w-2xl px-4 py-16 text-sm">Loading…</p>;
  }

  if (!expense) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <p className="text-lg font-bold">Expense not found.</p>
        <Link to="/expenses" className="btn-primary mt-5 min-h-[44px]">
          Back to expenses
        </Link>
      </div>
    );
  }

  const participants =
    expense.sharedWithIds && expense.sharedWithIds.length > 0
      ? expense.sharedWithIds
      : people.map((p) => p.id);
  const share = expense.amount / participants.length;

  const onDelete = async () => {
    if (!window.confirm('Delete this expense?')) return;
    setBusy(true);
    setError('');
    try {
      await deleteExpense(expense.id);
      navigate('/expenses');
    } catch {
      setError('Could not delete. Please try again.');
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <Link to="/expenses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 dark:text-brand-400">
        <ArrowLeft className="h-4 w-4" /> Back to expenses
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
        {expense.description}
      </h1>
      <p className="mt-2 text-2xl font-bold">{formatRupees(expense.amount)}</p>

      <div className="card mt-6 space-y-3 p-5 text-sm">
        <div className="flex justify-between">
          <span className="text-ink-muted dark:text-ink-muted">Paid by</span>
          <span className="font-semibold">{nameOf(expense.paidById)}</span>
        </div>
        {expense.date && (
          <div className="flex justify-between">
            <span className="text-ink-muted dark:text-ink-muted">Date</span>
            <span className="font-semibold">
              {new Date(expense.date).toLocaleDateString('en-IN', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-ink-muted dark:text-ink-muted">Split between</span>
          <span className="font-semibold">{participants.length} people</span>
        </div>
      </div>

      <h2 className="mt-8 text-lg font-bold">Who owes what</h2>
      <ul className="mt-3 space-y-2">
        {participants.map((pid) => (
          <li key={pid} className="card flex items-center justify-between p-4 text-sm">
            <span className="font-semibold">{nameOf(pid)}</span>
            <span>
              {pid === expense.paidById
                ? `Paid, own share ${formatRupees(share)}`
                : `Owes ${nameOf(expense.paidById)} ${formatRupees(share)}`}
            </span>
          </li>
        ))}
      </ul>

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}
      <button
        type="button"
        onClick={onDelete}
        disabled={busy}
        className="mt-8 inline-flex min-h-[44px] items-center gap-2 rounded-control border border-red-500/60 px-4 text-sm font-semibold text-red-500 disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" /> Delete expense
      </button>
    </div>
  );
}
