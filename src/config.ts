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
  /** A free 20-minute call to talk a project through before any scope or quote. */
  intro: 'https://cal.com/suitupdev/intro',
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
  /** Name on the owner's ID, used where the law needs it: the trading-name line in Terms and Privacy. */
  legalName: 'Sri Hari Haran Gurumanchi',
  role: 'Founder and engineering contact',
  // 840x1050 (4:5). If you replace it, keep the size and update the width/height in Founder.astro.
  photo: '/brand/founder.jpg',
  photoAlt: 'Hariharan, founder of Suitup',
  // Owner's own description (12 December 2026). He is not described as a full-stack engineer anywhere.
  bio: [
    'Hariharan is the founder of Suitup. He works closely with founders to understand their problems, shape the product and lead its development, and explores practical ways to bring AI into the products Suitup builds.',
  ],
  knowsAbout: ['Product development', 'Applied AI'],
  github: links.github,
  linkedin: links.linkedin,
} as const;

/**
 * The rest of the team, listed with the founder on /about/. Names, responsibilities and descriptions are the
 * owner's own words (12 December 2026).
 * Add a person's links only when they supply them.
 */
export interface TeamMember {
  name: string;
  /** Area of responsibility, as given by the owner. */
  role: string;
  /** What this person contributes to a client's project. */
  focus: string;
  /** Leads the studio with the founder: listed beside him and set larger on /about/. */
  lead?: boolean;
  github?: string;
  linkedin?: string;
}

export const team: TeamMember[] = [
  {
    // Role set by the owner, 13 December 2026: creative and technical lead, second to the founder.
    name: 'Vamshi Thirumal Reddy',
    role: 'Creative & Technical Director',
    focus: 'Researches emerging AI tools and technologies and supports the studio’s outreach.',
    lead: true,
  },
  {
    name: 'Wasif Ahmed',
    role: 'Full-stack Engineering & Security',
    focus: 'Works across the application, reviews its security and investigates the underlying causes of technical issues.',
  },
  {
    name: 'Pavan',
    role: 'Applied AI & Backend Engineering',
    focus: 'Builds backend services and APIs, and integrates AI into products where it solves a practical problem.',
  },
  {
    // Added by the owner, 14 December 2026.
    name: 'Pradeep S',
    role: 'Product Design & Quality Assurance',
    focus: 'Designs user flows and interfaces, then tests the finished product to make sure it works as intended across devices.',
  },
];

/**
 * Call hours (owner, 29 December 2026). Cal.com's schedule is set in Europe/London, so the UK times hold all year.
 * UK and US Eastern are 5 hours apart except for a few weeks around the March and October/November clock changes.
 */
export const callHours = '8 am to 6 pm UK time, Monday to Friday (up to 1 pm US Eastern)';
/** Email reply promise shown beside the call hours. */
export const replyTime = 'We reply to email within one business day.';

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

/** Standby: monthly plans that keep an app running (owner, 16 December 2026). Month to month, 30 days' notice. */
export type StandbyTier = 'watch' | 'backup' | 'onCall';
export const standbyPrices: Record<StandbyTier, Price> = {
  watch: { gbp: 195, usd: 250, per: 'month' },
  backup: { gbp: 695, usd: 895, per: 'month' },
  onCall: { gbp: 1750, usd: 2300, per: 'month' },
};

/** Hours beyond a Standby plan's monthly fix hours. */
export const standbyExtraHour: Price = { gbp: 75, usd: 95 };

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
  lastUpdated: '29 December 2026',
  draftPaths: ['/terms/', '/privacy/'],
} as const;
