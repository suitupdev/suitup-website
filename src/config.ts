/**
 * Single source of truth for links, contact details and prices.
 * Change a value here and every page updates.
 */

export const site = {
  name: 'Suitup',
  url: 'https://suitup.dev',
  tagline: 'Software, meticulously engineered.',
  description:
    'Suitup is an independent software engineering studio. We build new software, take over existing codebases and fix what breaks as products grow.',
  email: 'hari@suitup.dev',
  // TODO: add the registered business address before launch. Do not invent one.
  address: '',
  base: 'Hyderabad, India',
} as const;

export const links = {
  booking: 'https://cal.com/suitupdev/app-health-check',
  github: 'https://github.com/channi23',
  linkedin: 'https://www.linkedin.com/in/sri-hariharan-sharma-aa1478286/',
} as const;

/**
 * Optional per-offer booking links. Leave empty to use links.booking.
 */
export const bookingOverrides: Partial<Record<OfferId, string>> = {
  // audit: 'https://cal.com/...',
};

export const founder = {
  name: 'Hariharan',
  fullName: 'Sri Hari Haran Sharma',
  role: 'Founder and engineering contact',
  // 840x1050 (4:5). If you replace it, keep the size and update the width/height in Founder.astro.
  photo: '/brand/founder.jpg',
  photoAlt: 'Hariharan, founder of Suitup',
  bio: [
    'Hariharan (Sri Hari Haran Sharma) is a full-stack engineer based in Hyderabad, India. He currently does security audits, fixes and feature work for an AI video startup, has worked on AI agent evaluation, and contributes to the open-source Twenty CRM.',
    'At Suitup, he is your named engineering contact.',
  ],
  knowsAbout: ['Full-stack engineering', 'Application security audits', 'AI agent evaluation'],
  github: links.github,
  linkedin: links.linkedin,
} as const;

/**
 * The rest of the team, listed with the founder on /about/. Names and responsibilities as given by the owner
 * (10 and 12 December 2026); descriptions restate what each person does, nothing more.
 * Add a person's links only when they supply them.
 */
export interface TeamMember {
  name: string;
  /** Area of responsibility, as given by the owner. */
  role: string;
  /** What this person contributes to a client's project. */
  focus: string;
  github?: string;
  linkedin?: string;
}

export const team: TeamMember[] = [
  {
    name: 'Wasif Ahmed',
    role: 'Full-stack Engineering & Security',
    focus: 'Works across the whole stack and deep in the internals of client apps, and runs Suitup’s security audits.',
  },
  {
    name: 'Pavan',
    role: 'Applied AI & Backend Engineering',
    focus: 'Designs the APIs and backend services a product relies on, and builds AI into it in ways that are easy to verify.',
  },
  {
    name: 'Vamshi',
    role: 'Research & Outreach',
    focus: 'Researches AI tools, agents and LLM-powered systems for the team, and supports Suitup’s outreach.',
  },
];

/** Daily overlap window for questions. Confirmed by the owner, 10 December 2026. */
export const overlapHours = '1:30–2:30 pm UK / 9–10 am US Eastern';

export type OfferId = 'healthCheck' | 'audit' | 'rescue' | 'partner';

export interface Price {
  gbp: number;
  usd: number;
  from?: boolean;
  per?: 'month';
}

/** Prices exclude taxes. USD values are set price points, not conversions. */
export const prices: Record<OfferId, Price> = {
  healthCheck: { gbp: 295, usd: 395 },
  audit: { gbp: 950, usd: 1250 },
  rescue: { gbp: 1950, usd: 2600, from: true },
  partner: { gbp: 2400, usd: 3200, from: true, per: 'month' },
};

/** Larger custom builds within a Rescue Sprint. USD set by the owner (not in the brief). */
export const customBuild: Price = { gbp: 2950, usd: 3900, from: true };

export const analytics = {
  // Set to true and fill in the domain once Plausible is set up.
  plausibleEnabled: false,
  plausibleDomain: 'suitup.dev',
  plausibleSrc: 'https://plausible.io/js/script.tagged-events.js',
  bookingEvent: 'Booking Click',
} as const;

const fmt = (n: number) => n.toLocaleString('en-GB');

/** "£295 / $395", "From £1,950 / $2,600", "From £2,400 / $3,200 per month" */
export function formatPrice(p: Price, opts: { short?: boolean } = {}): string {
  const base = `£${fmt(p.gbp)} / $${fmt(p.usd)}`;
  const from = p.from ? 'From ' : '';
  const per = p.per === 'month' ? (opts.short ? '/month' : ' per month') : '';
  return `${from}${base}${per}`;
}

/** GBP only, used where the brief's copy shows a single price, e.g. "from £1,950". */
export function formatGbp(p: Price): string {
  return `${p.from ? 'from ' : ''}£${fmt(p.gbp)}${p.per === 'month' ? '/month' : ''}`;
}

export function bookingUrl(offer?: OfferId): string {
  return (offer && bookingOverrides[offer]) || links.booking;
}

/**
 * Legal pages. Set draft to true to show a draft banner, noindex the pages and drop them from the sitemap.
 * Update lastUpdated whenever the terms or privacy policy change.
 */
export const legal = {
  draft: false,
  lastUpdated: '10 December 2026',
  draftPaths: ['/terms/', '/privacy/'],
} as const;
