import { prices, customBuild, formatPrice } from '../config';

export interface FaqItem {
  q: string;
  /** Plain-text answer (also used for FAQPage JSON-LD). */
  a: string;
  /** Optional link appended after the answer. */
  link?: { href: string; label: string };
}

/** Home FAQ. Every answer restates a policy already published on /security, /pricing or /terms. */
export const homeFaq: FaqItem[] = [
  {
    q: 'Will you work with my existing application?',
    a: 'Yes. We fix and extend the app you already have. If a rebuild would genuinely make more sense, we tell you.',
  },
  {
    q: 'Do I have to share production access?',
    a: 'No. We ask only for the access a task needs, with MFA and separate access for each engineer. Changes are tested on staging, and we remove our access when the work ends.',
    link: { href: '/security/', label: 'See how we handle security' },
  },
  {
    q: 'Will I retain ownership of my code?',
    a: 'Yes. You own the code we deliver once it’s paid for, and we work in your own repositories and accounts.',
  },
  {
    q: 'What happens after an App Health Check?',
    a: `You get a short written report of prioritised risks and a 20-minute walkthrough. If you want them fixed, the ${formatPrice(prices.healthCheck)} fee is credited toward an Audit or Rescue Sprint booked within 30 days.`,
  },
  {
    q: 'How do you price larger work?',
    a: `In writing, before work starts. Changes to scope are quoted first. A Rescue Sprint starts ${formatPrice(prices.rescue).replace('From', 'from')}, custom builds ${formatPrice(customBuild).replace('From', 'from')}.`,
  },
  {
    q: 'Do you use AI tools on my code?',
    a: 'Only with your written permission, and never with secrets or customer data.',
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
