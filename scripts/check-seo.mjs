// Post-build checks on dist/. Fails the build if any page breaks the SEO or tracking rules.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const dist = new URL('../dist/', import.meta.url).pathname;
const htmlFiles = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.html')) htmlFiles.push(p);
  }
})(dist);

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

const errors = [];
const titles = new Map();
const descriptions = new Map();

for (const file of htmlFiles) {
  const page = '/' + relative(dist, file).replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  const fail = (msg) => errors.push(`${page}: ${msg}`);

  const title = decode(html.match(/<title>(.*?)<\/title>/s)?.[1] ?? '');
  if (!title) fail('missing <title>');
  else if (title.length >= 60) fail(`title is ${title.length} chars (must be under 60)`);

  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  if (desc.length < 140 || desc.length > 155) fail(`description is ${desc.length} chars (must be 140 to 155)`);

  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (!noindex) {
    if (!/<link rel="canonical" href="https:\/\/suitup\.dev\//.test(html)) fail('missing canonical on https://suitup.dev');
    if (titles.has(title)) fail(`duplicate title with ${titles.get(title)}`);
    if (descriptions.has(desc)) fail(`duplicate description with ${descriptions.get(desc)}`);
    titles.set(title, page);
    descriptions.set(desc, page);
  }

  const h1s = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s !== 1) fail(`has ${h1s} <h1> elements (must be 1)`);

  for (const img of html.match(/<img\b[^>]*>/g) ?? []) {
    // Empty alt is allowed only for images explicitly marked decorative.
    const decorative = /\balt=""/.test(img) && /aria-hidden="true"/.test(img);
    if (!decorative && !/\balt="[^"]+"/.test(img)) fail(`image without alt text: ${img.slice(0, 80)}`);
    if (!/\bwidth="\d+"/.test(img) || !/\bheight="\d+"/.test(img)) fail(`image without width/height: ${img.slice(0, 80)}`);
  }

  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
    try {
      JSON.parse(m[1]);
    } catch {
      fail('invalid JSON-LD');
    }
  }

  for (const tag of ['og:title', 'og:description', 'og:image', 'twitter:card']) {
    if (!html.includes(`"${tag}"`)) fail(`missing ${tag}`);
  }

  // Internal links must point at a built page (and an existing #anchor when given).
  for (const [, href] of html.matchAll(/<a\b[^>]*href="(\/[^"]*)"/g)) {
    const [path, hash] = href.split('#');
    const target = join(dist, path.endsWith('/') ? `${path}index.html` : path);
    let targetHtml;
    try {
      targetHtml = readFileSync(target, 'utf8');
    } catch {
      fail(`broken internal link: ${href}`);
      continue;
    }
    if (hash && path.endsWith('/') && !targetHtml.includes(`id="${hash}"`)) fail(`missing anchor: ${href}`);
  }

  // Every booking link (our own cal.com/suitupdev pages) must carry the Plausible event class.
  for (const a of html.match(/<a\b[^>]*href="https:\/\/cal\.com\/suitupdev[^"]*"[^>]*>/g) ?? []) {
    if (!a.includes('plausible-event-name=')) fail(`booking link without Plausible event: ${a.slice(0, 100)}`);
  }
}

if (errors.length) {
  console.error(`SEO check failed (${errors.length}):\n` + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(`SEO check passed: ${htmlFiles.length} pages.`);
