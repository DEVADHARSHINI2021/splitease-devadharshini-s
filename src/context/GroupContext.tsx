import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

export interface Person {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidById: string;
  date: string;
  /** ids of people sharing this expense; empty/null means everyone */
  sharedWithIds: string[] | null;
}

export interface PersonBalance {
  person: Person;
  paid: number;
  share: number;
  balance: number;
}

interface GroupState {
  people: Person[];
  expenses: Expense[];
  loading: boolean;
  addPerson: (name: string) => Promise<boolean>;
  removePerson: (id: string) => Promise<void>;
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

interface ApiPerson {
  _id: string;
  name: string;
}

interface ApiExpense {
  _id: string;
  description: string;
  amount: number;
  paidBy: string;
  date?: string;
  sharedWith?: string[] | null;
}

const GroupContext = createContext<GroupState | null>(null);

let nextId = 1;
const makeId = () => `local-${nextId++}`;

/** First-letter-capitalised display name (display only). */
export const displayName = (name: string) =>
  name.trim().replace(/\b\p{L}/gu, (c) => c.toUpperCase());

export function GroupProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [people, setPeople] = useState<Person[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      setPeople([]);
      setExpenses([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api<{ people: ApiPerson[] } | ApiPerson[]>('/api/people'),
      api<{ expenses: ApiExpense[] } | ApiExpense[]>('/api/expenses'),
    ])
      .then(([peopleRes, expensesRes]) => {
        if (cancelled) return;
        const rawPeople = Array.isArray(peopleRes) ? peopleRes : peopleRes.people;
        const rawExpenses = Array.isArray(expensesRes) ? expensesRes : expensesRes.expenses;
        setPeople(
          (rawPeople ?? []).map((p) => ({ id: p._id, name: p.name }))
        );
        setExpenses(
          (rawExpenses ?? []).map((e) => ({
            id: e._id,
            description: e.description,
            amount: e.amount,
            paidById: e.paidBy,
            date: e.date ?? '',
            sharedWithIds: e.sharedWith && e.sharedWith.length > 0 ? e.sharedWith : null,
          }))
        );
      })
      .catch(() => {
        // request failures leave the lists empty; forms surface 401 via api()
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  const addPerson = useCallback(
    async (name: string): Promise<boolean> => {
      const trimmed = name.trim();
      if (!trimmed) return false;
      if (people.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) return false;
      const res = await api<{ person: ApiPerson } | ApiPerson>('/api/people', {
        method: 'POST',
        body: JSON.stringify({ name: trimmed }),
      });
      const created = 'person' in res ? res.person : res;
      setPeople((prev) => [...prev, { id: created._id, name: created.name }]);
      return true;
    },
    [people]
  );

  const removePerson = useCallback(async (id: string) => {
    await api(`/api/people/${id}`, { method: 'DELETE' });
    setPeople((prev) => prev.filter((p) => p.id !== id));
    setExpenses((prev) => prev.filter((e) => e.paidById !== id));
  }, []);

  const addExpense = useCallback(
    async (
      description: string,
      amount: number,
      paidById: string,
      sharedWithIds: string[] | null
    ) => {
      if (!description.trim() || !Number.isFinite(amount) || amount <= 0) return;
      if (!people.some((p) => p.id === paidById)) return;
      const res = await api<{ expense: ApiExpense } | ApiExpense>('/api/expenses', {
        method: 'POST',
        body: JSON.stringify({
          description: description.trim(),
          amount,
          paidBy: paidById,
          sharedWith: sharedWithIds ?? [],
        }),
      });
      const created = 'expense' in res ? res.expense : res;
      setExpenses((prev) => [
        ...prev,
        {
          id: created._id,
          description: created.description,
          amount: created.amount,
          paidById: created.paidBy,
          date: created.date ?? '',
          sharedWithIds:
            created.sharedWith && created.sharedWith.length > 0 ? created.sharedWith : null,
        },
      ]);
    },
    [people]
  );

  const updateExpense = useCallback(
    async (
      id: string,
      description: string,
      amount: number,
      paidById: string,
      sharedWithIds: string[] | null
    ) => {
      if (!description.trim() || !Number.isFinite(amount) || amount <= 0) return;
      const res = await api<{ expense: ApiExpense } | ApiExpense>(`/api/expenses/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          description: description.trim(),
          amount,
          paidBy: paidById,
          sharedWith: sharedWithIds ?? [],
        }),
      });
      const updated = 'expense' in res ? res.expense : res;
      setExpenses((prev) =>
        prev.map((e) =>
          e.id === id
            ? {
                ...e,
                description: updated.description,
                amount: updated.amount,
                paidById: updated.paidBy,
                date: updated.date ?? e.date,
                sharedWithIds:
                  updated.sharedWith && updated.sharedWith.length > 0
                    ? updated.sharedWith
                    : null,
              }
            : e
        )
      );
    },
    []
  );

  const deleteExpense = useCallback(async (id: string) => {
    await api(`/api/expenses/${id}`, { method: 'DELETE' });
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  }, []);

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
    people,
    expenses,
    loading,
    addPerson,
    removePerson,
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
