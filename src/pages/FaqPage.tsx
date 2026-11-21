import { FaqAccordion } from '@/components/FaqAccordion';

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-shell px-4 py-12 sm:px-6 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted dark:text-ink-muted sm:text-base">
          Everything about groups, expenses, splits and balances — in plain words.
        </p>
      </header>
      <FaqAccordion />
    </div>
  );
}
