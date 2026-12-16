import { prices, customBuild, formatPrice, type OfferId } from '../config';

export interface Offer {
  id: OfferId;
  name: string;
  /** Card line, word for word from the brief. */
  line: string;
  price: string;
  /** Detail page. Phase 2 points these at the dedicated offer pages. */
  href: string;
  /** Anchor id on /pricing. */
  anchor: string;
  /** Scope, from the brief's offer table. */
  includes: string[];
  /** Commercial terms shown under the scope. */
  terms?: string[];
}

export const offers: Offer[] = [
  {
    id: 'healthCheck',
    name: 'App Health Check',
    line: "A short review of your app’s biggest risks, ranked, with next steps. Fee credited toward a fix.",
    price: formatPrice(prices.healthCheck),
    href: '/pricing/#health-check',
    anchor: 'health-check',
    includes: [
      'One app',
      'Prioritised risks',
      'Short written report',
      '20-minute walkthrough',
    ],
    terms: [
      'Fee credited toward an Audit or Rescue Sprint booked within 30 days.',
      'Also the way into the Standby Watch plan.',
    ],
  },
  {
    id: 'audit',
    name: 'Production Readiness Audit',
    line: 'A deeper review of logins, data access, secrets and payments, with evidence and a fix plan.',
    price: formatPrice(prices.audit),
    href: '/pricing/#audit',
    anchor: 'audit',
    includes: [
      'Authentication and access rules',
      'Database policies (e.g. Supabase RLS)',
      'Secrets and API keys',
      'Dependencies',
      'Evidence-backed findings and a fix plan',
    ],
  },
  {
    id: 'rescue',
    name: 'App Rescue Sprint',
    line: 'We fix what matters most, with tested pull requests and a handover report.',
    price: formatPrice(prices.rescue),
    href: '/pricing/#rescue-sprint',
    anchor: 'rescue-sprint',
    includes: [
      'Agreed scope',
      'Fixes implemented as tested pull requests',
      'Staging verification',
      'Handover notes',
      '30-day regression warranty',
    ],
    terms: [`Larger custom builds ${formatPrice(customBuild).replace('From', 'from')}.`],
  },
  {
    id: 'partner',
    name: 'Engineering Partner',
    line: '40 hours a month on your backlog, with daily progress updates.',
    price: formatPrice(prices.partner, { short: true }),
    href: '/pricing/#engineering-partner',
    anchor: 'engineering-partner',
    includes: [
      '40 engineering hours a month',
      'One active workstream',
      'Named engineering contact',
      'Daily progress update',
    ],
    terms: ["Unused hours don’t roll over.", "Cancel with 30 days’ notice."],
  },
];

export const offer = (id: OfferId) => offers.find((o) => o.id === id)!;
