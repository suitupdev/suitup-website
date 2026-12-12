import { prices, customBuild, formatPrice, type OfferId } from '../config';

export type ServiceArt = 'check' | 'secure' | 'build' | 'ai' | 'crm' | 'ongoing';

export interface Service {
  id: string;
  name: string;
  /** One line under the name, visible when closed. */
  line: string;
  problem: string;
  work: string;
  receive: string[];
  price: string;
  /** Booking offer for the CTA; services without one link to a call. */
  offer?: OfferId;
  cta: { label: string; href?: string };
  art: ServiceArt;
}

/** Prices and terms come from src/config.ts and match /pricing exactly. */
export const services: Service[] = [
  {
    id: 'health-check',
    name: 'App Health Check',
    line: 'A quick, honest look at your app’s biggest risks.',
    problem: 'You’re not sure what could break, leak or fail once real customers arrive.',
    work: 'We review one app and rank its biggest risks, in plain English.',
    receive: ['Prioritised risks', 'A short written report', 'A 20-minute walkthrough'],
    price: `${formatPrice(prices.healthCheck)}. Credited toward an Audit or Rescue Sprint booked within 30 days.`,
    offer: 'healthCheck',
    cta: { label: 'Get your app checked' },
    art: 'check',
  },
  {
    id: 'security',
    name: 'Security and Production Readiness',
    line: 'A deeper review of logins, data access, secrets and payments.',
    problem: 'Customers are about to trust your app with accounts, data or money.',
    work: 'We review authentication and access rules, database policies such as Supabase RLS, secrets and API keys, and dependencies.',
    receive: ['Evidence-backed findings', 'A fix plan in priority order'],
    price: `Production Readiness Audit, ${formatPrice(prices.audit)}.`,
    offer: 'audit',
    cta: { label: 'Book a call' },
    art: 'secure',
  },
  {
    id: 'product-engineering',
    name: 'Product Engineering',
    line: 'We fix what matters most, without a rebuild.',
    problem: 'You know what’s wrong, or the audit told you, and it needs fixing properly.',
    work: 'We agree a scope, then fix it with tested pull requests, checked on staging before anything goes live.',
    receive: ['Tested pull requests', 'Staging verification', 'Handover notes', '30-day regression warranty'],
    price: `App Rescue Sprint, ${formatPrice(prices.rescue).replace('From', 'from')}. Larger custom builds ${formatPrice(customBuild).replace('From', 'from')}.`,
    offer: 'rescue',
    cta: { label: 'Book a call' },
    art: 'build',
  },
  {
    id: 'ai-integrations',
    name: 'AI Integrations',
    line: 'AI features that do useful work, with outputs you can check.',
    problem: 'You want AI to automate a workflow or power a feature, and it has to be reliable.',
    work: 'We connect the right models and tools to your product, with error handling and outputs that are easy to verify.',
    receive: ['A working integration in your codebase', 'Tests and documentation'],
    price: 'Scoped and quoted in writing after a call.',
    cta: { label: 'Talk to us about it' },
    art: 'ai',
  },
  {
    id: 'crm',
    name: 'Custom CRM Development',
    line: 'A CRM built around how you sell, or the one you have, connected properly.',
    problem: 'Your customer data is spread across tools, or your CRM doesn’t fit how you work.',
    work: 'We build a CRM for your process, or integrate and extend the one you already use.',
    receive: ['A CRM you own', 'Integrations with your existing tools'],
    price: 'Scoped and quoted in writing after a call.',
    cta: { label: 'Talk to us about it' },
    art: 'crm',
  },
  {
    id: 'ongoing',
    name: 'Ongoing Engineering',
    line: 'A steady engineering team for your backlog.',
    problem: 'There’s more to build than you have engineers for, every month.',
    work: 'We work through your backlog, one workstream at a time, with a named engineering contact.',
    receive: ['40 engineering hours a month', 'A daily progress update'],
    price: `Engineering Partner, ${formatPrice(prices.partner).replace('From', 'from')}. Unused hours don’t roll over. Cancel with 30 days’ notice.`,
    offer: 'partner',
    cta: { label: 'Book a call' },
    art: 'ongoing',
  },
];
