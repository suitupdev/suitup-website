/**
 * Third-party statistics, sourced and kept for reference. Not shown on the site since the studio
 * repositioning (December 2026). Every item must link to its source if it is used again.
 * Re-check these before relying on them, and update `checked` when you do.
 * Researched and checked 10 December 2026.
 */
export interface Stat {
  kind: 'growth' | 'risk';
  /** The headline figure, shown large. */
  figure: string;
  /** What the figure means, completing the sentence. */
  caption: string;
  source: string;
  date: string;
  href: string;
}

export const stats: Stat[] = [
  {
    kind: 'growth',
    figure: '~1M',
    caption: 'new projects started on Lovable every week',
    source: 'TechCrunch',
    date: 'June 2026',
    href: 'https://techcrunch.com/2026/06/09/lovable-says-it-has-hit-500m-in-annualized-revenue-with-1-million-new-projects-a-week/',
  },
  {
    kind: 'growth',
    figure: '25%',
    caption: 'of one Y Combinator batch had codebases that were about 95% AI-generated',
    source: 'TechCrunch',
    date: 'March 2025',
    href: 'https://techcrunch.com/2025/03/06/a-quarter-of-startups-in-ycs-current-cohort-have-codebases-that-are-almost-entirely-ai-generated',
  },
  {
    kind: 'growth',
    figure: '84%',
    caption: 'of developers use or plan to use AI tools in their work',
    source: 'Stack Overflow Developer Survey',
    date: '2025',
    href: 'https://survey.stackoverflow.co/2025/ai',
  },
  {
    kind: 'risk',
    figure: '38%',
    caption: 'of coding tasks where AI-generated code still failed security tests',
    source: 'Veracode',
    date: 'October 2026',
    href: 'https://veracode.com/press-release/veracode-finds-first-meaningful-gain-in-ai-code-security-since-2025-as-average-pass-rate-hits-62',
  },
  {
    kind: 'risk',
    figure: '2,000+',
    caption: 'vulnerabilities and 400+ exposed secrets found in a scan of 5,600 vibe-coded apps',
    source: 'Escape',
    date: '2025',
    href: 'https://escape.tech/blog/methodology-how-we-discovered-vulnerabilities-apps-built-with-vibe-coding/',
  },
  {
    kind: 'risk',
    figure: 'Critical',
    caption: 'Lovable flaw (CVE-2025-48757) let unauthenticated attackers read and write generated apps’ databases',
    source: 'NIST National Vulnerability Database',
    date: '2025',
    href: 'https://nvd.nist.gov/vuln/detail/CVE-2025-48757',
  },
];
