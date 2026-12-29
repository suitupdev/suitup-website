import { standbyPrices, standbyExtraHour, prices, formatPrice, type StandbyTier } from '../config';
import type { FaqItem } from './faq';

/**
 * Standby: monthly plans that keep an app running after it ships. Every promise here is a response time,
 * never a promise to fix anything. Prices come from src/config.ts and match /pricing and /terms.
 */

export interface StandbyPlan {
  id: StandbyTier;
  name: string;
  /** Who the plan suits, in one line. */
  forWhom: string;
  price: string;
  /** How a client joins. */
  entry: string;
  includes: string[];
}

const everyPlan = [
  'Uptime and error monitoring, with alerts to us',
  'Monthly security and package updates, tested before release',
  'Your System Map, kept current',
  'A monthly health report in plain English',
];

export const standbyPlans: StandbyPlan[] = [
  {
    id: 'watch',
    name: 'Watch',
    forWhom: 'For a product with its first users.',
    price: formatPrice(standbyPrices.watch, { short: true }),
    entry: `Join after an App Health Check (${formatPrice(prices.healthCheck)}).`,
    includes: [...everyPlan, '1 fix hour a month', 'Response to a critical problem by the next business day'],
  },
  {
    id: 'backup',
    name: 'Backup',
    forWhom: 'For a product with paying customers.',
    price: formatPrice(standbyPrices.backup, { short: true }),
    entry: 'Join after a Production Readiness Audit or a Rescue Sprint.',
    includes: [...everyPlan, '5 fix hours a month', 'Response to a critical problem within 4 business hours'],
  },
  {
    id: 'onCall',
    name: 'On-call',
    forWhom: 'For a business that depends on its product every day.',
    price: formatPrice(standbyPrices.onCall, { short: true }),
    entry: 'Join after a Production Readiness Audit or a Rescue Sprint.',
    includes: [
      ...everyPlan,
      '12 fix hours a month',
      'Response to a critical problem within 1 hour, 8 am to 6 pm UK time on weekdays',
      'A named engineer and a weekly check-in',
    ],
  },
];

/** Commercial terms shared by all three plans. Kept in step with /terms. */
export const standbyTerms = [
  'Month to month. Cancel with 30 days’ notice.',
  'Paid monthly in advance.',
  'Unused fix hours don’t roll over.',
  `Extra hours ${formatPrice(standbyExtraHour)} an hour, agreed before we start.`,
  'New features are quoted and billed separately.',
];

export const standbyFaq: FaqItem[] = [
  {
    q: 'What counts as a critical problem?',
    a: 'Your product is down, people can’t sign in or pay, or customer data may be exposed. We confirm when we start work on it; the response time is when that happens, not a promise of when the fix is finished.',
  },
  {
    q: 'What are business hours?',
    a: '9 am to 6 pm UK time, Monday to Friday, except UK bank holidays. On-call adds a 1-hour response from 8 am to 6 pm UK time on weekdays.',
  },
  {
    q: 'What if I need a new feature?',
    a: 'Fix hours are for keeping what you have working. New features are quoted in writing and billed separately, or covered by the Engineering Partner plan.',
  },
  {
    q: 'What if someone else changes the app?',
    a: 'That’s fine; tell us what changed. If a change made outside the plan breaks something, we fix it from your monthly hours, and agree any extra time with you first.',
  },
  {
    q: 'What do you need from us?',
    a: 'Access to your code repository, hosting and database, given with least privilege. The monitoring tools run in your own accounts where possible, so they stay with you if you leave.',
  },
  {
    q: 'What is the System Map?',
    a: 'A plain-English document of how your product works inside: its parts, where data lives, the outside services it relies on, how it is released and what tends to break. You keep a copy, and we update it every month.',
  },
  {
    q: 'How is this different from the Engineering Partner plan?',
    a: 'Standby keeps a product you already have running. Engineering Partner is 40 hours a month of new work on your backlog.',
  },
];
