import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Users,
  ReceiptText,
  Scale,
  Plane,
  Home,
  Building2,
  UtensilsCrossed,
} from 'lucide-react';
import { useGroup } from '@/context/GroupContext';
import { FaqAccordion } from '@/components/FaqAccordion';

const steps = [
  {
    icon: Users,
    title: 'Create a group',
    text: 'Add 2 to 6 friends by name. No account needed.',
  },
  {
    icon: ReceiptText,
    title: 'Add expenses',
    text: 'Log what was spent, how much, and who paid.',
  },
  {
    icon: Scale,
    title: 'See balances',
    text: 'Everyone\u2019s fair share, worked out to the rupee.',
  },
];

const useCases = [
  {
    icon: Plane,
    title: 'Trips',
    text: 'Hotels, fuel and tickets — settle once at the end.',
  },
  {
    icon: Home,
    title: 'Roommates',
    text: 'Rent, groceries, utilities — a running monthly tab.',
  },
  {
    icon: Building2,
    title: 'Hostels',
    text: 'Late-night maggi and laundry — who paid, finally clear.',
  },
  {
    icon: UtensilsCrossed,
    title: 'Group outings',
    text: 'Dinners and movie nights — split without the math.',
  },
];

export default function HomePage() {
  const { people } = useGroup();

  return (
    <div>
      {/* Hero — centered */}
      <section className="mx-auto max-w-shell px-4 py-16 text-center sm:px-6 sm:py-20">
        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold leading-[1.1] tracking-tight text-ink dark:text-ink-inverse sm:text-5xl md:text-6xl">
          Split expenses.
          <br />
          Keep friendships simple.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ink-muted dark:text-ink-muted sm:text-lg">
          SplitEasy tracks every rupee your group spends and works out
          exactly who owes what.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link to="/group" className="btn-primary min-h-[44px] px-6 py-3 text-base">
            Create a group <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href="#how-it-works"
            className="text-sm font-semibold text-brand-600 underline-offset-4 hover:underline dark:text-brand-400"
          >
            How it works
          </a>
        </div>
        {people.length > 0 && (
          <p className="mt-4 text-sm text-ink-soft dark:text-ink-muted">
            Welcome back — {people.length} {people.length === 1 ? 'person' : 'people'} in your
            group.
          </p>
        )}
      </section>

      {/* How it works — three steps */}
      <section
        id="how-it-works"
        className="section-alt border-y border-stone-200 dark:border-stone-700/60"
      >
        <div className="mx-auto max-w-shell px-4 py-14 sm:px-6 sm:py-16">
          <h2 className="text-center text-2xl font-extrabold tracking-tight sm:text-3xl">
            How it works
          </h2>
          <p className="mx-auto mt-2 max-w-md text-center text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
            Three steps, no sign-up, no spreadsheet.
          </p>
          <ol className="mt-10 grid gap-4 sm:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, index) => (
              <li key={title} className="card p-6">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-control bg-brand-600 text-white dark:bg-brand-400 dark:text-[#262220]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-bold text-brand-600 dark:text-brand-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
                  {text}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Use cases */}
      <section className="mx-auto max-w-shell px-4 py-14 sm:px-6 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Made for shared spending
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
              Any time 2–6 people spend together, SplitEasy keeps the math honest.
            </p>
          </div>
          <Link
            to="/use-cases"
            className="text-sm font-semibold text-brand-600 underline-offset-4 hover:underline dark:text-brand-400"
          >
            All use cases
          </Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {useCases.map(({ icon: Icon, title, text }) => (
            <Link
              key={title}
              to="/use-cases"
              className="card p-5 transition hover:border-brand-400 hover:shadow-md"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-control bg-brand-50 text-brand-600 dark:bg-[#211E1B] dark:text-brand-400">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
                {text}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="section-alt border-y border-stone-200 dark:border-stone-700/60">
        <div className="mx-auto max-w-shell px-4 py-14 sm:px-6 sm:py-16">
          <h2 className="text-center text-2xl font-extrabold tracking-tight sm:text-3xl">
            Frequently asked questions
          </h2>
          <p className="mx-auto mb-10 mt-2 max-w-md text-center text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
            Everything about groups, expenses, splits and balances.
          </p>
          <FaqAccordion />
          <p className="mt-8 text-center text-sm text-ink-muted dark:text-ink-muted">
            More on the{' '}
            <Link
              to="/faq"
              className="font-semibold text-brand-600 underline-offset-4 hover:underline dark:text-brand-400"
            >
              full FAQ page
            </Link>
            .
          </p>
        </div>
      </section>

      {/* CTA band */}
      <section className="mx-auto max-w-shell px-4 py-14 sm:px-6 sm:py-16">
        <div className="card mx-auto max-w-2xl p-8 text-center sm:p-10">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            Ready to settle up?
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ink-muted dark:text-ink-muted">
            Add your group once and every expense after that takes seconds. Your
            data lives only on this device.
          </p>
          <Link to="/group" className="btn-primary mt-6 px-6 py-3 text-base">
            Create a group <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
