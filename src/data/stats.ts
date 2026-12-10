/**
 * Third-party statistics shown on the homepage. Every item must link to its source.
 * Re-check these before relying on them, and update `checked` when you do.
 * Researched and checked 10 December 2026.
 */
export interface Stat {
  kind: 'growth' | 'risk';
  text: string;
  source: string;
  date: string;
  href: string;
}

export const stats: Stat[] = [
  {
    kind: 'growth',
    text: 'Lovable users now start about 1 million new projects a week',
    source: 'TechCrunch',
    date: 'June 2026',
    href: 'https://techcrunch.com/2026/06/09/lovable-says-it-has-hit-500m-in-annualized-revenue-with-1-million-new-projects-a-week/',
  },
  {
    kind: 'growth',
    text: 'A quarter of one Y Combinator batch had codebases that were about 95% AI-generated',
    source: 'TechCrunch',
    date: 'March 2025',
    href: 'https://techcrunch.com/2025/03/06/a-quarter-of-startups-in-ycs-current-cohort-have-codebases-that-are-almost-entirely-ai-generated',
  },
  {
    kind: 'growth',
    text: '84% of developers use or plan to use AI tools in their work',
    source: 'Stack Overflow Developer Survey',
    date: '2025',
    href: 'https://survey.stackoverflow.co/2025/ai',
  },
  {
    kind: 'risk',
    text: 'AI-generated code still failed security tests in 38% of the coding tasks Veracode tested',
    source: 'Veracode',
    date: 'October 2026',
    href: 'https://veracode.com/press-release/veracode-finds-first-meaningful-gain-in-ai-code-security-since-2025-as-average-pass-rate-hits-62',
  },
  {
    kind: 'risk',
    text: 'A scan of 5,600 vibe-coded apps found 2,000+ vulnerabilities and 400+ exposed secrets',
    source: 'Escape',
    date: '2025',
    href: 'https://escape.tech/blog/methodology-how-we-discovered-vulnerabilities-apps-built-with-vibe-coding/',
  },
  {
    kind: 'risk',
    text: 'A critical Lovable flaw (CVE-2025-48757) let unauthenticated attackers read and write generated apps’ databases',
    source: 'NIST National Vulnerability Database',
    date: '2025',
    href: 'https://nvd.nist.gov/vuln/detail/CVE-2025-48757',
  },
];
