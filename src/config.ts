/**
 * Single source of truth for links, contact details and prices.
 * Change a value here and every page updates.
 */

export const site = {
  name: 'Suitup',
  url: 'https://suitup.dev',
  tagline: 'You sleep. We ship.',
  description:
    'Suitup is the engineering team behind AI-built startups: we secure, fix and extend products built with tools like Lovable, Bolt, Cursor and Supabase.',
  email: 'hari@suitup.dev',
  // TODO: add the registered business address before launch. Do not invent one.
  address: '',
  base: 'Hyderabad, India',
} as const;

export const links = {
  // TODO: replace with the real Cal.com event URL.
  booking: 'https://cal.com/TODO-suitup/app-health-check',
  github: 'https://github.com/channi23',
  // TODO: add the LinkedIn profile URL.
  linkedin: '',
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
  // TODO: replace public/brand/founder.jpg with a real photo (4:5, at least 720x900),
  // then change photoAlt to describe it, e.g. "Hariharan, founder of Suitup".
  photo: '/brand/founder.jpg',
  photoAlt: 'Placeholder for a photo of Hariharan, founder of Suitup',
  // TODO: review this bio draft.
  bio: [
    'Hariharan (Sri Hari Haran Sharma) is a full-stack engineer based in Hyderabad, India. He currently does security audits, fixes and feature work for an AI video startup, has worked on AI agent evaluation, and contributes to the open-source Twenty CRM.',
    'At Suitup, he is your named engineering contact.',
  ],
  knowsAbout: ['Full-stack engineering', 'Application security audits', 'AI agent evaluation'],
  github: links.github,
  linkedin: links.linkedin,
} as const;

/**
 * TODO: confirm real team hours and holidays, then update.
 * Brief: "1:30 to 2:30 pm UK / 9 to 10 am US Eastern (adjust to real team hours)".
 */
export const overlapHours = '1:30 to 2:30 pm UK / 9 to 10 am US Eastern';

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
 * Legal pages are drafts until reviewed by a lawyer.
 * While true: a draft banner shows, the pages are noindex, and they are left out of the sitemap.
 */
export const legal = {
  draft: true,
  lastUpdated: '10 December 2026',
  draftPaths: ['/terms/', '/privacy/'],
} as const;
