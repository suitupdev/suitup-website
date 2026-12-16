import { prices, customBuild, standbyPrices, formatPrice, type OfferId } from '../config';

export interface Service {
  id: string;
  name: string;
  /** 1: lead services, given the most room. 2: a full entry. 3: a compact row. */
  tier: 1 | 2 | 3;
  /** What it is and what you get, in plain prose. Technologies named only where relevant. */
  text: string;
  /** Price and commercial terms, exactly as on /pricing. */
  price: string;
  /**
   * Where the button goes. The App Health Check books the paid review on Cal.com (labelled as such);
   * everything else opens the matching enquiry on /contact/, which offers a free intro call or an email.
   */
  cta: { label: string; offer: 'healthCheck' } | { label: string; href: string };
  /** An optional second, quieter link under the button. */
  more?: { label: string; href: string };
}

const from = (s: string) => s.replace('From', 'from');

/** Prices and terms come from src/config.ts and match /pricing exactly. */
export const services: Service[] = [
  {
    id: 'product-engineering',
    name: 'Product Engineering',
    tier: 1,
    text: 'New products and new features, designed and built by the people you talk to. We scope the work in writing first, then build in your own repositories, usually with React and Next.js, Supabase and Stripe. Every change is reviewed, tested and checked on a staging copy before release, and you get handover notes and documentation at the end.',
    price: `Custom builds ${from(formatPrice(customBuild))}, quoted in writing before work starts.`,
    cta: { label: 'Discuss a project', href: '/contact/#project' },
  },
  {
    id: 'rescue',
    name: 'AI Application Rescue',
    tier: 1,
    text: 'For products built with Lovable, Bolt or Cursor that now have to hold up for real customers. We start with an App Health Check: one app, its biggest risks ranked in plain English, a short written report and a 20-minute walkthrough. If fixes are worth making, a Rescue Sprint makes them as tested pull requests, checked on staging, with handover notes and a 30-day regression warranty. No rebuild.',
    price: `App Health Check ${formatPrice(prices.healthCheck)}, credited toward an Audit or Rescue Sprint booked within 30 days. App Rescue Sprint ${from(formatPrice(prices.rescue))}.`,
    cta: { label: 'Start with a Health Check', offer: 'healthCheck' },
  },
  {
    id: 'security',
    name: 'Security and Production Readiness',
    tier: 2,
    text: 'A deeper review before customers trust you with accounts, data or money: authentication and access rules, database policies such as Supabase row-level security, secrets and API keys, and dependencies. You get evidence-backed findings and a fix plan in priority order.',
    price: `Production Readiness Audit, ${formatPrice(prices.audit)}.`,
    cta: { label: 'Discuss a security review', href: '/contact/#security' },
    more: { label: 'How we audit: the Suitup Audit Standard', href: '/audit-standard/' },
  },
  {
    id: 'standby',
    name: 'Standby',
    tier: 2,
    text: 'Ship fast. We’ll handle what breaks. A monthly plan that keeps your product running after launch: we map how it works inside, watch it, keep it updated and fix it when it breaks, with set response times and fix hours each month. You keep a plain-English map of your own system.',
    price: `Watch ${formatPrice(standbyPrices.watch, { short: true })}, Backup ${formatPrice(standbyPrices.backup, { short: true })}, On-call ${formatPrice(standbyPrices.onCall, { short: true })}. Month to month.`,
    cta: { label: 'See the Standby plans', href: '/standby/' },
  },
  {
    id: 'ai-integrations',
    name: 'AI Integrations',
    tier: 3,
    text: 'Models connected to your product to automate a workflow or power a feature, often with LangChain or LangGraph, and outputs checked against a JSON Schema so they are easy to verify. Delivered in your codebase with tests and documentation.',
    price: 'Scoped and quoted in writing after a call.',
    cta: { label: 'Discuss an integration', href: '/contact/#integrations' },
  },
  {
    id: 'crm',
    name: 'Custom CRM Development',
    tier: 3,
    text: 'A CRM built around how your team sells, or the one you already use, connected to your other tools and extended. You own it.',
    price: 'Scoped and quoted in writing after a call.',
    cta: { label: 'Discuss a CRM', href: '/contact/#integrations' },
  },
  {
    id: 'ongoing',
    name: 'Ongoing Engineering',
    tier: 3,
    text: '40 engineering hours a month on your backlog, one workstream at a time, with a named engineering contact and a daily progress update.',
    price: `Engineering Partner, ${from(formatPrice(prices.partner))}. Unused hours don’t roll over. Cancel with 30 days’ notice.`,
    cta: { label: 'Discuss ongoing work', href: '/contact/#ongoing' },
  },
];

/** Where each priced offer's "talk to us" button goes on /pricing. */
export const enquiryFor: Record<Exclude<OfferId, 'healthCheck'>, string> = {
  audit: '/contact/#security',
  rescue: '/contact/#rescue',
  partner: '/contact/#ongoing',
};
