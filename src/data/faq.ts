import { prices, formatPrice } from '../config';

export interface FaqItem {
  q: string;
  /** Plain-text answer (also used for FAQPage JSON-LD). */
  a: string;
  /** Optional link appended after the answer. */
  link?: { href: string; label: string };
}

/** Word for word from the brief, except where noted in the step notes. */
export const homeFaq: FaqItem[] = [
  { q: 'Who owns the code?', a: 'You do. We work in your repositories and accounts.' },
  {
    q: 'How do you keep my app and data safe?',
    a: 'Written NDA, least-privilege access with MFA, staging first, and you approve every release.',
    link: { href: '/security/', label: 'See how we handle security' },
  },
  {
    q: 'Do you use AI tools on my code?',
    a: 'Only with your written permission, and never with secrets or customer data.',
  },
  {
    q: 'Do I need to rebuild my app?',
    a: 'We assess honestly and tell you whether repair or rebuild makes more sense.',
  },
  {
    q: 'How does the time difference work?',
    a: 'We make progress during your night and keep a daily overlap window for questions.',
  },
  { q: 'Can I start small?', a: `Yes, with the ${formatPrice(prices.healthCheck)} Health Check.` },
  {
    q: 'Who will I work with?',
    a: "The Suitup team, with Hariharan, Suitup's founder, as your named engineering contact.",
  },
];

/** /pricing FAQ: answers built only from the brief's offer table and rules. */
export const pricingFaq: FaqItem[] = [
  {
    q: 'How much does it cost to fix a Lovable app?',
    a: `It depends on what needs fixing. A ${formatPrice(prices.healthCheck)} Health Check shows your biggest risks and next steps. A Rescue Sprint for an agreed scope starts ${formatPrice(prices.rescue).replace('From', 'from')}.`,
  },
  {
    q: 'Is the Health Check fee credited?',
    a: 'Yes. The fee is credited toward an Audit or Rescue Sprint booked within 30 days.',
  },
  {
    q: 'What if the scope changes?',
    a: 'Every offer starts with a written scope. Changes to scope are quoted before any work on them starts.',
  },
  {
    q: 'Do prices include tax?',
    a: 'No. Prices exclude taxes. USD prices are set price points, not currency conversions.',
  },
  {
    q: 'Can I cancel the monthly plan?',
    a: "Yes, with 30 days' notice. Unused hours don't roll over.",
  },
];
