import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, Users, AlertCircle, CheckCheck } from 'lucide-react';
import { useGroup } from '@/context/GroupContext';

export default function AddExpensePage() {
  const { people, addExpense, expenses } = useGroup();
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidById, setPaidById] = useState('');
  const [sharedWithIds, setSharedWithIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  const canUseForm = people.length >= 2;

  const toggleShared = (id: string) => {
    setSharedWithIds((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const amountNum = parseFloat(amount);
    if (!description.trim()) {
      setError('Please add a description.');
      return;
    }
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setError('Please enter an amount greater than zero.');
      return;
    }
    if (!paidById) {
      setError('Please choose who paid.');
      return;
    }
    const sharedWith = sharedWithIds.length > 0 ? sharedWithIds : null;
    addExpense(description, amountNum, paidById, sharedWith);
    setDescription('');
    setAmount('');
    setPaidById('');
    setSharedWithIds([]);
  };

  if (!canUseForm) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <div className="card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-control bg-brand-50 text-brand-700 dark:bg-[#211E1B] dark:text-brand-400">
            <Users className="h-6 w-6" />
          </span>
          <h1 className="mt-4 text-xl font-extrabold">Almost there</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
            Add at least 2 people to start adding expenses.
          </p>
          <Link to="/group" className="btn-primary mt-6 min-h-[44px] px-6 py-3">
            Go to group setup
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Add an expense</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
          Log what the group spent. It gets split equally among everyone unless
          you pick specific people below.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="card mt-8 space-y-5 p-5 sm:p-6">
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
            className="input-base mt-1.5"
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
              min="0"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="input-base pl-10"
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
            className="input-base mt-1.5"
          >
            <option value="">Choose a person…</option>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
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
                className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-400"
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
                      ? 'border-brand-400 bg-brand-400 text-ink'
                      : 'border-stone-300 bg-white text-ink-muted hover:border-brand-500 hover:text-brand-600 dark:border-stone-600 dark:bg-surface-dark dark:text-ink-inverse dark:hover:border-brand-300'
                  }`}
                >
                  {person.name}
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

        <button type="submit" className="btn-primary w-full min-h-[44px] py-3">
          Add expense
        </button>
      </form>

      {expenses.length > 0 && (
        <Link to="/expenses" className="btn-secondary mt-4 w-full min-h-[44px] py-3">
          <CheckCheck className="h-4 w-4" /> View all expenses
        </Link>
      )}
    </div>
  );
}
