import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Plane,
  Home,
  Building2,
  UtensilsCrossed,
  CheckCircle2,
} from 'lucide-react';

const useCases = [
  {
    icon: Plane,
    title: 'Weekend trips',
    text: 'One friend books the hotel, another fills the tank, a third grabs dinner. Add each expense as it happens and SplitEasy keeps a running total, so settling up is one payment instead of a chain of five.',
    points: ['Log costs on the go', 'Everyone sees the same fair share', 'Settle once, not five times'],
  },
  {
    icon: Home,
    title: "Roommates' bills",
    text: 'Rent, electricity, Wi-Fi and the shared grocery run. Keep a monthly tab that shows exactly who has paid their part and who is falling behind — before it becomes an awkward conversation.',
    points: ['A running tab across the month', 'Payer and amount on every entry', 'Delete mistakes in one tap'],
  },
  {
    icon: Building2,
    title: 'Hostel expenses',
    text: 'Late-night maggi, laundry day, a shared kettle for the block. Small amounts add up fast; SplitEasy remembers the little ones so nobody has to keep receipts.',
    points: ['Perfect for small daily spends', 'Up to 6 people per group', 'Rupee-accurate balances'],
  },
  {
    icon: UtensilsCrossed,
    title: 'Group outings',
    text: 'Dinners, movie tickets, birthday cake. See who covered what at the table and leave with balances already worked out — not a calculator argument.',
    points: ['Split one meal fairly', 'Know who is owed instantly', 'Works right on your phone'],
  },
];

export default function UseCasesPage() {
  return (
    <div className="mx-auto max-w-shell px-4 py-12 sm:px-6 sm:py-16">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Built for every kind of shared spend
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
          Any time a group of 2–6 people spends together, SplitEasy keeps the
          math honest. Here is how it fits four common situations.
        </p>
      </header>

      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {useCases.map(({ icon: Icon, title, text, points }) => (
          <article key={title} className="card flex flex-col p-6 sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-control bg-brand-700 text-white">
              <Icon className="h-5 w-5" />
            </span>
            <h2 className="mt-4 text-xl font-bold">{title}</h2>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
              {text}
            </p>
            <ul className="mt-4 space-y-1.5">
              {points.map((point) => (
                <li
                  key={point}
                  className="flex items-center gap-2 text-sm font-medium text-ink dark:text-ink-inverse"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-400" />
                  {point}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <section className="card mx-auto mt-12 max-w-2xl p-8 text-center sm:p-10">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          Got a group in mind?
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
          Set up your people in under a minute — no account required.
        </p>
        <Link to="/group" className="btn-primary mt-6 px-6 py-3 text-base">
          Go to Group Setup <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
