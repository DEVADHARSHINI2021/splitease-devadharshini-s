import { useState } from 'react';
import { Link } from 'react-router-dom';
import { UserPlus, X, Users, AlertCircle, ArrowRight } from 'lucide-react';
import { useGroup, displayName } from '@/context/GroupContext';

export default function GroupPage() {
  const { people, addPerson, removePerson } = useGroup();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError('Please enter a name.');
      return;
    }
    setBusy(true);
    try {
      await addPerson(name);
      setName('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add that person.');
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async (id: string) => {
    setError('');
    try {
      await removePerson(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not remove that person.');
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Group setup</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
          Add the people sharing your costs. Each person is an equal member of the
          group, and you need at least 2 to split.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="card mt-8 p-5 sm:p-6">
        <label htmlFor="person-name" className="text-sm font-semibold">
          Add a person
        </label>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
          <input
            id="person-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError('');
            }}
            placeholder="e.g. Aman"
            maxLength={30}
            className="input-base flex-1"
          />
          <button type="submit" disabled={busy} className="btn-primary min-h-[44px]">
            <UserPlus className="h-4 w-4" /> Add person
          </button>
        </div>
        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-700 dark:text-red-400">
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        )}
      </form>

      <section className="card mt-6 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Your group
          </h2>
          <span className="rounded bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-800 dark:bg-[#211E1B] dark:text-brand-400">
            {people.length} {people.length === 1 ? 'person' : 'people'}
          </span>
        </div>

        {people.length === 0 ? (
          <p className="mt-4 rounded-control bg-canvas-light px-4 py-8 text-center text-sm text-ink-soft dark:bg-[#211E1B] dark:text-ink-muted">
            No one added yet. Add the first person above to get started.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {people.map((person, index) => (
              <li
                key={person.id}
                className="flex items-center justify-between rounded-control border border-stone-200 px-4 py-2.5 transition hover:border-brand-400 dark:border-stone-700/60 dark:hover:border-brand-500/50"
              >
                <span className="flex items-center gap-3 text-sm font-semibold">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  {displayName(person.name)}
                </span>
                <button
                  onClick={() => handleRemove(person.id)}
                  aria-label={`Remove ${displayName(person.name)}`}
                  className="rounded-control p-2 text-ink-soft transition hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {people.length >= 2 ? (
        <Link to="/add-expense" className="btn-primary mt-6 w-full min-h-[44px] py-3">
          Next: add an expense <ArrowRight className="h-4 w-4" />
        </Link>
      ) : (
        <p className="mt-6 rounded-control border border-brand-300 bg-brand-50 px-4 py-3 text-center text-sm font-medium text-ink dark:border-brand-300/30 dark:bg-brand-400/10 dark:text-ink-inverse">
          Add at least {2 - people.length === 1 ? 'one more person' : '2 people'} to start
          adding expenses.
        </p>
      )}
    </div>
  );
}
