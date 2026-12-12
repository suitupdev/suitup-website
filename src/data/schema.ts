/**
 * JSON-LD builders. Every fact here comes from src/config.ts or src/data/*.
 * Nodes reference each other by @id so search engines see one connected entity.
 */
import { site, links, founder, prices, type OfferId, type Price } from '../config';
import { offers } from './offers';
import type { FaqItem } from './faq';

type Node = Record<string, unknown>;

export const ids = {
  org: `${site.url}/#organization`,
  website: `${site.url}/#website`,
  service: `${site.url}/#professional-service`,
  founder: `${site.url}/about/#founder`,
};

const sameAs = (...urls: string[]) => urls.filter(Boolean);

export function organization(): Node {
  return {
    '@type': 'Organization',
    '@id': ids.org,
    name: site.name,
    url: `${site.url}/`,
    logo: `${site.url}/icon-v2-512.png`,
    email: site.email,
    description: site.description,
    slogan: site.tagline,
    founder: { '@id': ids.founder },
  };
}

export function website(): Node {
  return {
    '@type': 'WebSite',
    '@id': ids.website,
    url: `${site.url}/`,
    name: site.name,
    publisher: { '@id': ids.org },
    inLanguage: 'en-GB',
  };
}

function priceSpec(p: Price): Node[] {
  const unit = p.per === 'month' ? { unitText: 'MON' } : {};
  return [
    { '@type': 'UnitPriceSpecification', price: p.gbp, priceCurrency: 'GBP', valueAddedTaxIncluded: false, ...unit },
    { '@type': 'UnitPriceSpecification', price: p.usd, priceCurrency: 'USD', valueAddedTaxIncluded: false, ...unit },
  ];
}

function offerNode(id: OfferId): Node {
  const o = offers.find((x) => x.id === id)!;
  return {
    '@type': 'Offer',
    name: o.name,
    description: o.line,
    url: `${site.url}${o.href}`,
    priceSpecification: priceSpec(prices[id]),
    itemOffered: { '@type': 'Service', name: o.name, description: o.line, provider: { '@id': ids.org } },
  };
}

export function professionalService(): Node {
  return {
    '@type': 'ProfessionalService',
    '@id': ids.service,
    name: site.name,
    url: `${site.url}/`,
    image: `${site.url}/og.png`,
    email: site.email,
    description: site.description,
    parentOrganization: { '@id': ids.org },
    address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressCountry: 'IN' },
    areaServed: [
      { '@type': 'Country', name: 'United Kingdom' },
      { '@type': 'Country', name: 'United States' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Suitup services',
      itemListElement: offers.map((o) => offerNode(o.id)),
    },
  };
}

export function person(): Node {
  return {
    '@type': 'Person',
    '@id': ids.founder,
    name: founder.fullName,
    alternateName: founder.name,
    jobTitle: 'Founder',
    description: founder.bio.join(' '),
    worksFor: { '@id': ids.org },
    homeLocation: { '@type': 'Place', name: site.base },
    knowsAbout: founder.knowsAbout,
    url: `${site.url}/about/`,
    sameAs: sameAs(links.github, links.linkedin),
  };
}

/** One Service node, for the phase 2 offer pages. */
export function service(id: OfferId, path: string, description: string): Node {
  const o = offers.find((x) => x.id === id)!;
  return {
    '@type': 'Service',
    '@id': `${site.url}${path}#service`,
    name: o.name,
    description,
    url: `${site.url}${path}`,
    provider: { '@id': ids.org },
    areaServed: ['United Kingdom', 'United States'],
    offers: { '@type': 'Offer', priceSpecification: priceSpec(prices[id]) },
  };
}

export function faqPage(items: FaqItem[], path: string): Node {
  return {
    '@type': 'FAQPage',
    '@id': `${site.url}${path}#faq`,
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  };
}

export function webPage(path: string, name: string, description: string, type = 'WebPage'): Node {
  return {
    '@type': type,
    '@id': `${site.url}${path}#webpage`,
    url: `${site.url}${path}`,
    name,
    description,
    isPartOf: { '@id': ids.website },
    about: { '@id': ids.org },
    inLanguage: 'en-GB',
  };
}
