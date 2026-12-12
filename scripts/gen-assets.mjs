// Generates every icon from the approved S in public/brand/suitup-icon.svg: white S on Suitup's deep emerald.
// Run with `npm run assets` and commit the output in public/.
//
// The S path is read from the approved artwork and never redrawn. Only the ground changes (deep emerald,
// --brand in src/styles/tokens.css) and, for the 16 px favicon only, the S is drawn a little larger so it
// stays recognisable at that size without touching the edges.
//
// Filenames carry a version (V) so browsers that cached an older icon, Safari especially, fetch the new
// one. The unversioned names browsers request on their own (/favicon.ico, /apple-touch-icon.png) and the
// older names are written too, with the same artwork, so nothing anywhere still serves an old mark.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const V = 'v2';
const BRAND = '#073d30';
const root = new URL('../public/', import.meta.url);
const src = await readFile(new URL('brand/suitup-icon.svg', root), 'utf8');
const S = src.match(/<path[^>]*\bd="([^"]+)"/)[1];

// The approved placement: scale 0.77 about the S's own centre (314, 423 in path units), centred in 512.
const place = (k) => `translate(${(255.6 - 314 * k).toFixed(2)} ${(254.5 - 423 * k).toFixed(2)}) scale(${k})`;
const icon = ({ rx = 112, k = 0.77 } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512"><title>Suitup</title>` +
  `<rect width="512" height="512" rx="${rx}" fill="${BRAND}"/>` +
  `<path fill="#ffffff" transform="${place(k)}" d="${S}"/></svg>`;

const rounded = icon(); // browser tabs and bookmarks
const square = icon({ rx: 0 }); // iOS and Android round the corners themselves
const tiny = icon({ rx: 72, k: 0.88 }); // 16 px: larger S, gentler corners
// Safari pinned tabs: a single-colour silhouette; Safari fills it with the mask-icon colour.
const pinned = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><path transform="${place(0.9)}" d="${S}"/></svg>`;

const png = (svg, size) => sharp(Buffer.from(svg), { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

async function ico(file) {
  const sizes = [16, 32, 48];
  const images = await Promise.all(sizes.map((s) => png(s === 16 ? tiny : rounded, s)));
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(sizes.length, 4);
  let offset = 6 + 16 * sizes.length;
  const entries = sizes.map((s, i) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(s, 0);
    e.writeUInt8(s, 1);
    e.writeUInt8(0, 2); // palette
    e.writeUInt8(0, 3); // reserved
    e.writeUInt16LE(1, 4); // colour planes
    e.writeUInt16LE(32, 6); // bits per pixel
    e.writeUInt32LE(images[i].length, 8);
    e.writeUInt32LE(offset, 12);
    offset += images[i].length;
    return e;
  });
  await writeFile(new URL(file, root), Buffer.concat([header, ...entries, ...images]));
}

const manifest = (v) =>
  JSON.stringify(
    {
      name: 'Suitup',
      short_name: 'Suitup',
      icons: [
        { src: `/icon-${v}-192.png`, sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: `/icon-${v}-512.png`, sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: `/icon-${v}-maskable-512.png`, sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
      theme_color: '#FAFAF7',
      background_color: '#FAFAF7',
      display: 'browser',
    },
    null,
    2,
  ) + '\n';

for (const [file, data] of [
  [`favicon-${V}.svg`, rounded + '\n'],
  ['favicon.svg', rounded + '\n'],
  [`safari-pinned-tab-${V}.svg`, pinned + '\n'],
  [`site-${V}.webmanifest`, manifest(V)],
  ['site.webmanifest', manifest(V)],
]) {
  await writeFile(new URL(file, root), data);
}
for (const [file, svg, size] of [
  [`apple-touch-icon-${V}.png`, square, 180],
  ['apple-touch-icon.png', square, 180],
  [`icon-${V}-192.png`, rounded, 192],
  [`icon-${V}-512.png`, rounded, 512],
  [`icon-${V}-maskable-512.png`, square, 512],
  ['icon-192.png', rounded, 192],
  ['icon-512.png', rounded, 512],
]) {
  await writeFile(new URL(file, root), await png(svg, size));
}
await ico(`favicon-${V}.ico`);
await ico('favicon.ico');

console.log(`Icons written to public/ (version ${V}).`);
