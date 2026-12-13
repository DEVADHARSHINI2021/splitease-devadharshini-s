import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Wallet } from 'lucide-react';
import { displayName, formatRupees, useGroup } from '@/context/GroupContext';
import { api } from '@/lib/api';

type Settlement = {
  total: number;
  sharePerPerson: number;
  hasCustomSplits: boolean;
  balances: { name: string; paid: number; share: number; balance: number }[];
  payments: { from: string; to: string; amount: number }[];
};

type Load = { status: 'loading' } | { status: 'error'; message: string } |
  { status: 'ready'; data: Settlement };

function SettlementView({ groupId }: { groupId: string }) {
  const { groups } = useGroup();
  const group = groups.find(({ id }) => id === groupId);
  const [attempt, setAttempt] = useState(0);
  const [load, setLoad] = useState<Load>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    api<Settlement>(`/api/groups/${encodeURIComponent(groupId)}/settlements`, { signal: controller.signal })
      .then((data) => {
        if (controller.signal.aborted) return;
        if (!data || !Array.isArray(data.payments) || !Array.isArray(data.balances)) {
          throw new Error('Settle Up is not available yet. Please try again.');
        }
        setLoad({ status: 'ready', data });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setLoad({ status: 'error', message: error instanceof Error ? error.message : 'Could not load payments.' });
        }
      });
    return () => controller.abort();
  }, [groupId, attempt]);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <Link to="/group" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-brand-700 dark:text-brand-400">
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Back to groups
      </Link>
      <header className="mt-3">
        {group && <p className="break-words text-sm font-semibold text-brand-700 dark:text-brand-400">{group.name}</p>}
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">Settle Up</h1>
        <p className="mt-2 text-sm text-ink-muted">See who should pay whom to settle this group's expenses.</p>
      </header>
      {load.status === 'loading' && (
        <p role="status" className="card mt-6 p-5 text-sm">Calculating payments… The server may take about a minute to wake up.</p>
      )}
      {load.status === 'error' && (
        <div className="card mt-6 p-5">
          <p role="alert" className="text-sm text-red-700 dark:text-red-400">{load.message}</p>
          <button type="button" className="btn-secondary mt-3 min-h-[44px]" onClick={() => {
            setLoad({ status: 'loading' });
            setAttempt((n) => n + 1);
          }}>Try again</button>
        </div>
      )}
      {load.status === 'ready' && <Results data={load.data} />}
    </div>
  );
}

function Results({ data }: { data: Settlement }) {
  return <>
    <dl className="mt-6 grid gap-3 sm:grid-cols-2">
      <div className="card p-4"><dt className="text-sm text-ink-muted">Total spent</dt>
        <dd className="mt-1 break-words text-xl font-extrabold">{formatRupees(data.total)}</dd></div>
      <div className="card p-4"><dt className="text-sm text-ink-muted">{data.hasCustomSplits ? 'Average per member' : 'Share per person (rounded)'}</dt>
        <dd className="mt-1 break-words text-xl font-extrabold">{formatRupees(data.sharePerPerson)}</dd></div>
    </dl>
    <section className="card mt-5 p-5" aria-labelledby="payments-title">
      <h2 id="payments-title" className="flex items-center gap-2 text-lg font-bold"><Wallet aria-hidden="true" className="h-5 w-5 text-brand-600" /> Suggested payments</h2>
      {data.payments.length ? (
        <ul className="mt-3 space-y-2">
          {data.payments.map(({ from, to, amount }) => (
            <li key={JSON.stringify([from, to])} className="break-words rounded-control border border-stone-200 p-3 text-sm dark:border-stone-700">
              <strong>{displayName(from)}</strong> pays <strong>{displayName(to)}</strong> <strong>{formatRupees(amount)}</strong>.
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 flex items-center gap-2 text-sm font-semibold"><CheckCircle2 aria-hidden="true" className="h-5 w-5 text-brand-600" /> All settled. No payments needed.</p>
      )}
      <p className="mt-3 text-xs text-ink-muted">SplitEasy suggests payments. It does not send or record money.</p>
    </section>
    <section className="card mt-5 p-5" aria-labelledby="settlement-balances">
      <h2 id="settlement-balances" className="text-lg font-bold">Balances before payments</h2>
      <p className="mt-1 text-xs text-ink-muted">Shares follow each expense's selected members. Extra paise are assigned so the shares add up to the exact total.</p>
      <ul className="mt-3 divide-y divide-stone-200 dark:divide-stone-700">
        {data.balances.map(({ name, paid, share, balance }) => (
          <li key={name} className="break-words py-3 text-sm">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2">
              <strong className="min-w-0">{displayName(name)}</strong>
              <strong>{balance > 0 ? `Is owed ${formatRupees(balance)}` : balance < 0 ? `Owes ${formatRupees(-balance)}` : 'Even'}</strong>
            </div>
            <p className="mt-1 text-xs text-ink-muted">Paid {formatRupees(paid)} · Share {formatRupees(share)}</p>
          </li>
        ))}
      </ul>
    </section>
  </>;
}

export default function SettleUpPage() {
  const { groupId } = useParams();
  return groupId ? <SettlementView key={groupId} groupId={groupId} /> : <Link to="/group">Choose a group</Link>;
}
