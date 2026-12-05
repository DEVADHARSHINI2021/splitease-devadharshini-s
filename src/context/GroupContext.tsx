import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export interface Person {
  id: string;
  name: string;
}

export interface GroupInfo {
  id: string;
  name: string;
  members: string[];
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidById: string;
  date: string;
  /** names of members sharing this expense; empty/null means everyone */
  sharedWithIds: string[] | null;
}

export interface PersonBalance {
  person: Person;
  paid: number;
  share: number;
  balance: number;
}

interface GroupState {
  groups: GroupInfo[];
  currentGroup: GroupInfo | null;
  selectGroup: (id: string) => void;
  createGroup: (name: string, members: string[]) => Promise<boolean>;
  deleteGroup: (id: string) => Promise<void>;
  people: Person[];
  expenses: Expense[];
  loading: boolean;
  error: string | null;
  addExpense: (
    description: string,
    amount: number,
    paidById: string,
    sharedWithIds: string[] | null
  ) => Promise<void>;
  updateExpense: (
    id: string,
    description: string,
    amount: number,
    paidById: string,
    sharedWithIds: string[] | null
  ) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  total: number;
  equalShare: number;
  balances: PersonBalance[];
}

interface ApiGroup {
  _id: string;
  name: string;
  members: string[];
}

interface ApiExpense {
  _id: string;
  description: string;
  amount: number;
  paidBy: string;
  date?: string;
  sharedBy?: string[] | null;
}

const GroupContext = createContext<GroupState | null>(null);

const GROUP_KEY = 'currentGroupId';

/** First-letter-capitalised display name (display only). */
export const displayName = (name: string) =>
  name.trim().replace(/\b\p{L}/gu, (c) => c.toUpperCase());

const getSavedGroupId = (): string | null => {
  try {
    return localStorage.getItem(GROUP_KEY);
  } catch {
    return null;
  }
};

const saveGroupId = (id: string | null) => {
  try {
    if (id) localStorage.setItem(GROUP_KEY, id);
    else localStorage.removeItem(GROUP_KEY);
  } catch {
    // storage unavailable; session only
  }
};

const toGroup = (g: ApiGroup): GroupInfo => ({ id: g._id, name: g.name, members: g.members ?? [] });

const toExpense = (e: ApiExpense): Expense => ({
  id: e._id,
  description: e.description,
  amount: e.amount,
  paidById: e.paidBy,
  date: e.date ?? '',
  sharedWithIds: e.sharedBy && e.sharedBy.length > 0 ? e.sharedBy : null,
});

export function GroupProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [groups, setGroups] = useState<GroupInfo[]>([]);
  const [currentGroupId, setCurrentGroupId] = useState<string | null>(getSavedGroupId());
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load the logged-in user's groups.
  useEffect(() => {
    if (!user) {
      setGroups([]);
      setExpenses([]);
      setCurrentGroupId(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    api<ApiGroup[]>('/api/groups')
      .then((raw) => {
        if (cancelled) return;
        const list = (Array.isArray(raw) ? raw : []).map(toGroup);
        setGroups(list);
        setCurrentGroupId((saved) =>
          saved && list.some((g) => g.id === saved) ? saved : list[0]?.id ?? null
        );
      })
      .catch(() => {
        if (!cancelled) setError('Could not load your groups.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Remember which group is open.
  useEffect(() => {
    saveGroupId(currentGroupId);
  }, [currentGroupId]);

  const currentGroup = useMemo(
    () => groups.find((g) => g.id === currentGroupId) ?? null,
    [groups, currentGroupId]
  );

  // Load the open group's expenses.
  useEffect(() => {
    if (!user || !currentGroupId) {
      setExpenses([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    api<ApiExpense[]>(`/api/groups/${currentGroupId}/expenses`)
      .then((raw) => {
        if (!cancelled) setExpenses((Array.isArray(raw) ? raw : []).map(toExpense));
      })
      .catch(() => {
        if (!cancelled) setError('Could not load expenses.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user, currentGroupId]);

  const selectGroup = useCallback((id: string) => {
    setCurrentGroupId(id);
  }, []);

  const createGroup = useCallback(async (name: string, members: string[]): Promise<boolean> => {
    const created = toGroup(
      await api<ApiGroup>('/api/groups', {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), members }),
      })
    );
    setGroups((prev) => [created, ...prev]);
    setCurrentGroupId(created.id);
    return true;
  }, []);

  const deleteGroup = useCallback(async (id: string) => {
    await api(`/api/groups/${id}`, { method: 'DELETE' });
    setGroups((prev) => {
      const next = prev.filter((g) => g.id !== id);
      setCurrentGroupId((cur) => (cur === id ? next[0]?.id ?? null : cur));
      return next;
    });
  }, []);

  const addExpense = useCallback(
    async (
      description: string,
      amount: number,
      paidById: string,
      sharedWithIds: string[] | null
    ) => {
      if (!currentGroupId) return;
      if (!description.trim() || !Number.isFinite(amount) || amount <= 0) return;
      const created = toExpense(
        await api<ApiExpense>(`/api/groups/${currentGroupId}/expenses`, {
          method: 'POST',
          body: JSON.stringify({
            description: description.trim(),
            amount,
            paidBy: paidById,
            sharedBy: sharedWithIds ?? [],
          }),
        })
      );
      setExpenses((prev) => [...prev, created]);
    },
    [currentGroupId]
  );

  const updateExpense = useCallback(
    async (
      id: string,
      description: string,
      amount: number,
      paidById: string,
      sharedWithIds: string[] | null
    ) => {
      if (!currentGroupId) return;
      if (!description.trim() || !Number.isFinite(amount) || amount <= 0) return;
      const updated = toExpense(
        await api<ApiExpense>(`/api/groups/${currentGroupId}/expenses/${id}`, {
          method: 'PUT',
          body: JSON.stringify({
            description: description.trim(),
            amount,
            paidBy: paidById,
            sharedBy: sharedWithIds ?? [],
          }),
        })
      );
      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? { ...updated, date: updated.date || e.date } : e))
      );
    },
    [currentGroupId]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      if (!currentGroupId) return;
      await api(`/api/groups/${currentGroupId}/expenses/${id}`, { method: 'DELETE' });
      setExpenses((prev) => prev.filter((e) => e.id !== id));
    },
    [currentGroupId]
  );

  // Members of the open group, shaped like the old people list.
  const people = useMemo<Person[]>(
    () => (currentGroup ? currentGroup.members.map((name) => ({ id: name, name })) : []),
    [currentGroup]
  );

  const total = useMemo(
    () => expenses.reduce((sum, e) => sum + e.amount, 0),
    [expenses]
  );

  const equalShare = people.length > 0 ? total / people.length : 0;

  const balances = useMemo<PersonBalance[]>(() => {
    return people.map((person) => {
      const paid = expenses
        .filter((e) => e.paidById === person.id)
        .reduce((sum, e) => sum + e.amount, 0);
      const share = expenses.reduce((sum, e) => {
        const participants =
          e.sharedWithIds && e.sharedWithIds.length > 0
            ? e.sharedWithIds
            : people.map((p) => p.id);
        if (!participants.includes(person.id)) return sum;
        return sum + e.amount / participants.length;
      }, 0);
      return { person, paid, share, balance: paid - share };
    });
  }, [people, expenses]);

  const value: GroupState = {
    groups,
    currentGroup,
    selectGroup,
    createGroup,
    deleteGroup,
    people,
    expenses,
    loading,
    error,
    addExpense,
    updateExpense,
    deleteExpense,
    total,
    equalShare,
    balances,
  };

  return <GroupContext.Provider value={value}>{children}</GroupContext.Provider>;
}

export function useGroup(): GroupState {
  const ctx = useContext(GroupContext);
  if (!ctx) throw new Error('useGroup must be used within GroupProvider');
  return ctx;
}

export const formatRupees = (n: number) =>
  `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
