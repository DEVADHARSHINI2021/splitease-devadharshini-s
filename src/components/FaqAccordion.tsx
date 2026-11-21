import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const faqs = [
  {
    q: 'How do I create a group?',
    a: 'Open the Group page and add people by name, one at a time. You can add between 2 and 6 people, and you can remove someone later with the X next to their name. Removing a person also removes any expenses they paid for.',
  },
  {
    q: 'How do I add an expense?',
    a: 'On the Add Expense page, enter a description, the amount in rupees, and pick who paid from your group. The expense form unlocks once your group has at least 2 people.',
  },
  {
    q: 'How are expenses split?',
    a: 'By default, every expense is split equally among all members of the group. If you select specific people in the "Shared by" section, that expense is divided only among the selected people instead.',
  },
  {
    q: 'What do the balances mean?',
    a: 'Each person\'s balance is what they paid minus their share of the expenses. A positive number means they are owed money; a negative number means they owe money. Every balance is labelled "is owed" or "owes" so there is no guessing.',
  },
  {
    q: 'Can I delete an expense?',
    a: 'Yes. Every expense on the Expenses page has its own delete button, and deleting it immediately updates all totals and balances everywhere in the app.',
  },
  {
    q: 'How many people can be in a group?',
    a: 'Between 2 and 6. You can remove people to make room, and the group size is always shown on the Group page.',
  },
  {
    q: 'What are the limits of this demo?',
    a: 'SplitEasy is a front-end demo: everything lives in your browser\'s memory and resets when you refresh the page. There is no real login, no server, and nothing is stored or shared. Sign-up and login screens are demo-only.',
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-2xl space-y-3">
      {faqs.map((faq, index) => {
        const open = openIndex === index;
        return (
          <div key={faq.q} className="card overflow-hidden">
            <h3>
              <button
                onClick={() => setOpenIndex(open ? null : index)}
                aria-expanded={open}
                aria-controls={`faq-panel-${index}`}
                id={`faq-button-${index}`}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-ink transition hover:bg-brand-50/60 dark:text-ink-inverse dark:hover:bg-[#211E1B] sm:text-base"
              >
                {faq.q}
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-brand-700 transition-transform dark:text-brand-400 ${
                    open ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </h3>
            <div
              id={`faq-panel-${index}`}
              role="region"
              aria-labelledby={`faq-button-${index}`}
              hidden={!open}
              className="px-5 pb-5 text-sm leading-relaxed text-ink-muted dark:text-ink-muted"
            >
              {faq.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
