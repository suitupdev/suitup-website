// Generates favicons from public/brand/suitup-icon.svg (the S from the approved wordmark).
// Run once with `npm run assets` and commit the output in public/.
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const root = new URL('../public/', import.meta.url);
const src = await readFile(new URL('brand/suitup-icon.svg', root), 'utf8');

// Strip the embedded C2PA metadata block: it is ~7 KB and browsers don't need it.
const clean = src
  .replace(/<metadata[\s\S]*?<\/metadata>/g, '')
  .replace(/\s+xmlns:c2pa="[^"]*"/, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\n\s*\n/g, '\n')
  .trim();

await writeFile(new URL('favicon.svg', root), clean + '\n');

const png = (size) => sharp(Buffer.from(clean), { density: 384 }).resize(size, size).png().toBuffer();

await writeFile(new URL('apple-touch-icon.png', root), await png(180));
await writeFile(new URL('icon-192.png', root), await png(192));
await writeFile(new URL('icon-512.png', root), await png(512));

// favicon.ico: an ICO container holding 16, 32 and 48 px PNGs.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(png));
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
await writeFile(new URL('favicon.ico', root), Buffer.concat([header, ...entries, ...images]));

console.log('Favicons written to public/.');
