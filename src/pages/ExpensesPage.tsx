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
