import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export interface Person {
  id: string;
  name: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  paidById: string;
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
  addPerson: (name: string) => boolean;
  removePerson: (id: string) => void;
  addExpense: (
    description: string,
    amount: number,
    paidById: string,
    sharedWithIds: string[] | null
  ) => void;
  deleteExpense: (id: string) => void;
  total: number;
  equalShare: number;
  balances: PersonBalance[];
}

const GroupContext = createContext<GroupState | null>(null);

let nextId = 1;
const makeId = () => `id-${nextId++}`;

export function GroupProvider({ children }: { children: ReactNode }) {
  const [people, setPeople] = useState<Person[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  const addPerson = (name: string): boolean => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    if (people.length >= 6) return false;
    if (people.some((p) => p.name.toLowerCase() === trimmed.toLowerCase())) return false;
    setPeople([...people, { id: makeId(), name: trimmed }]);
    return true;
  };

  const removePerson = (id: string) => {
    setPeople(people.filter((p) => p.id !== id));
    setExpenses(expenses.filter((e) => e.paidById !== id));
  };

  const addExpense = (
    description: string,
    amount: number,
    paidById: string,
    sharedWithIds: string[] | null
  ) => {
    if (!description.trim() || !Number.isFinite(amount) || amount <= 0) return;
    if (!people.some((p) => p.id === paidById)) return;
    setExpenses([
      ...expenses,
      { id: makeId(), description: description.trim(), amount, paidById, sharedWithIds },
    ]);
  };

  const deleteExpense = (id: string) => {
    setExpenses(expenses.filter((e) => e.id !== id));
  };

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
    addPerson,
    removePerson,
    addExpense,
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
