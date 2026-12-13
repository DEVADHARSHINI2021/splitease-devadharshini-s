import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, AlertCircle, ArrowRight, Trash2, FolderPlus } from 'lucide-react';
import { useGroup, displayName } from '@/context/GroupContext';

export default function GroupsPage() {
  const { groups, currentGroup, selectGroup, createGroup, deleteGroup, loading, error: loadError } = useGroup();
  const [name, setName] = useState('');
  const [membersText, setMembersText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const members = [...new Set(membersText.split(',').map((m) => m.trim()).filter(Boolean))];
    if (!name.trim()) {
      setError('Please enter a group name.');
      return;
    }
    if (members.length < 2 || members.length > 6) {
      setError('A group needs 2 to 6 members. Separate the names with commas.');
      return;
    }
    setBusy(true);
    try {
      await createGroup(name, members);
      setName('');
      setMembersText('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the group.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Delete this group and its expenses?')) return;
    setError('');
    try {
      await deleteGroup(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete that group.');
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
      <header>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Your groups</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
          Each group has its own members and expenses. Create a group, open it, then add
          expenses and see who owes whom.
        </p>
      </header>

      <form onSubmit={handleCreate} className="card mt-8 p-5 sm:p-6">
        <label htmlFor="group-name" className="text-sm font-semibold">
          Create a group
        </label>
        <input
          id="group-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setError('');
          }}
          placeholder="Group name, e.g. Flatmates"
          maxLength={80}
          className="input-base mt-2 w-full"
        />
        <input
          id="group-members"
          type="text"
          value={membersText}
          onChange={(e) => {
            setMembersText(e.target.value);
            setError('');
          }}
          placeholder="Members, separated by commas: Aman, Priya, Karthik"
          className="input-base mt-2 w-full"
        />
        <button type="submit" disabled={busy} className="btn-primary mt-3 min-h-[44px] w-full">
          <FolderPlus className="h-4 w-4" /> {busy ? 'Creating…' : 'Create group'}
        </button>
        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-700 dark:text-red-400">
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        )}
      </form>

      <section className="card mt-6 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Users className="h-4 w-4 text-brand-600 dark:text-brand-400" /> Your groups
          </h2>
          <span className="rounded bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-800 dark:bg-[#211E1B] dark:text-brand-400">
            {groups.length} {groups.length === 1 ? 'group' : 'groups'}
          </span>
        </div>

        {loading && groups.length === 0 ? (
          <p role="status" className="mt-4 text-sm text-ink-muted">Loading your groups…</p>
        ) : loadError && groups.length === 0 ? (
          <p className="mt-4 text-sm text-ink-muted">Refresh the page to retry.</p>
        ) : groups.length === 0 ? (
          <p className="mt-4 rounded-control bg-canvas-light px-4 py-8 text-center text-sm text-ink-soft dark:bg-[#211E1B] dark:text-ink-muted">
            No groups yet. Create your first group above to get started.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {groups.map((group) => {
              const isOpen = currentGroup?.id === group.id;
              return (
                <li
                  key={group.id}
                  className="rounded-control border border-stone-200 px-4 py-3 transition hover:border-brand-400 dark:border-stone-700/60 dark:hover:border-brand-500/50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{group.name}</p>
                      <p className="mt-0.5 truncate text-xs text-ink-soft dark:text-ink-muted">
                        {group.members.map(displayName).join(', ')}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDelete(group.id)}
                      aria-label={`Delete ${group.name}`}
                      className="rounded-control p-2 text-ink-soft transition hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {isOpen ? (
                    <Link to="/expenses" className="btn-primary w-full min-h-[44px]">
                      Open expenses <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <button
                      onClick={() => selectGroup(group.id)}
                      className="btn-secondary w-full min-h-[44px]"
                    >
                      Open this group
                    </button>
                  )}
                  <Link to={`/groups/${group.id}/settle-up`} className="btn-secondary w-full min-h-[44px]">
                    Settle Up
                  </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {currentGroup && (
        <p className="mt-6 rounded-control border border-brand-300 bg-brand-50 px-4 py-3 text-center text-sm font-medium text-ink dark:border-brand-300/30 dark:bg-brand-400/10 dark:text-ink-inverse">
          Adding an expense? It goes into {currentGroup.name}.
        </p>
      )}
    </div>
  );
}
