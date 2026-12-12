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
  /**
   * Where the button goes. Only the App Health Check books on Cal.com (a paid review, labelled as such);
   * everything else opens the matching enquiry on /contact/.
   */
  cta: { label: string; offer: 'healthCheck' } | { label: string; href: string };
  art: ServiceArt;
}

const from = (s: string) => s.replace('From', 'from');

/** Prices and terms come from src/config.ts and match /pricing exactly. */
export const services: Service[] = [
  {
    id: 'product-engineering',
    name: 'Product Engineering',
    line: 'New products and features, designed and built to last.',
    problem: 'You need a product built, or new features shipped, by engineers who think about what happens after launch.',
    work: 'We scope the work in writing, then design and build it in your repositories, test every change and release it with you.',
    receive: ['A written scope and quote', 'Reviewed, tested code that you own', 'Staging checks before every release', 'Handover notes and documentation'],
    price: `Custom builds ${from(formatPrice(customBuild))}, quoted in writing before work starts.`,
    cta: { label: 'Discuss a project', href: '/contact/#project' },
    art: 'build',
  },
  {
    id: 'rescue',
    name: 'AI Application Rescue',
    line: 'For products built with Lovable, Bolt, Cursor or similar that now need to hold up.',
    problem: 'The demo works, but you’re not sure what will break, leak or fail once real customers arrive.',
    work: 'We start with an App Health Check that ranks the biggest risks in plain English, then fix what matters most in a Rescue Sprint, without a rebuild.',
    receive: [
      'Health Check: prioritised risks, a short report and a 20-minute walkthrough',
      'Rescue Sprint: tested pull requests, staging checks and handover notes',
      '30-day regression warranty on our fixes',
    ],
    price: `App Health Check ${formatPrice(prices.healthCheck)}, credited toward an Audit or Rescue Sprint booked within 30 days. App Rescue Sprint ${from(formatPrice(prices.rescue))}.`,
    cta: { label: 'Book the App Health Check', offer: 'healthCheck' },
    art: 'check',
  },
  {
    id: 'security',
    name: 'Security and Production Readiness',
    line: 'Logins, data access, secrets and payments, reviewed before customers rely on them.',
    problem: 'Customers are about to trust your product with accounts, data or money.',
    work: 'We review authentication and access rules, database policies such as Supabase RLS, secrets and API keys, and dependencies.',
    receive: ['Evidence-backed findings', 'A fix plan in priority order'],
    price: `Production Readiness Audit, ${formatPrice(prices.audit)}.`,
    cta: { label: 'Discuss a security review', href: '/contact/#security' },
    art: 'secure',
  },
  {
    id: 'ai-integrations',
    name: 'AI Integrations',
    line: 'AI features that do useful work, with outputs you can check.',
    problem: 'You want AI to automate a workflow or power a feature, and it has to be reliable.',
    work: 'We connect the right models and tools to your product, with error handling and outputs that are easy to verify.',
    receive: ['A working integration in your codebase', 'Tests and documentation'],
    price: 'Scoped and quoted in writing after a call.',
    cta: { label: 'Discuss an integration', href: '/contact/#integrations' },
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
    cta: { label: 'Discuss a CRM', href: '/contact/#integrations' },
    art: 'crm',
  },
  {
    id: 'ongoing',
    name: 'Ongoing Engineering',
    line: 'A steady engineering team for your backlog.',
    problem: 'There’s more to build than you have engineers for, every month.',
    work: 'We work through your backlog, one workstream at a time, with a named engineering contact.',
    receive: ['40 engineering hours a month', 'A daily progress update'],
    price: `Engineering Partner, ${from(formatPrice(prices.partner))}. Unused hours don’t roll over. Cancel with 30 days’ notice.`,
    cta: { label: 'Discuss ongoing work', href: '/contact/#ongoing' },
    art: 'ongoing',
  },
];

/** Where each priced offer's "talk to us" button goes on /pricing. */
export const enquiryFor: Record<Exclude<OfferId, 'healthCheck'>, string> = {
  audit: '/contact/#security',
  rescue: '/contact/#rescue',
  partner: '/contact/#ongoing',
};
