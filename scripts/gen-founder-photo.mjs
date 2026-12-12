// Founder portrait treatments, made from the original photograph without retouching or generating anything.
// The original (public/brand/founder.jpg) is never modified. Every treatment is a per-pixel tone or colour
// mapping on the same pixels, so the face, expression, hair, clothing and skin texture are exactly as shot.
//
//   node scripts/gen-founder-photo.mjs            writes the chosen treatment to public/brand/founder-portrait-*.webp/.jpg
//   node scripts/gen-founder-photo.mjs --compare DIR   writes all three treatments to DIR for review
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const SRC = new URL('../public/brand/founder.jpg', import.meta.url).pathname;
const OUT = new URL('../public/brand/', import.meta.url).pathname;
const CHOSEN = 'a';

// A head-and-shoulders crop at 4:5: the eyes sit about a third of the way down, with air above the hair.
const CROP = { left: 70, top: 40, width: 700, height: 875 };

const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
// A gentle S-curve: rich blacks and soft highlights, mid-tones kept so skin texture stays natural.
const curve = (x, k) => {
  const t = x / 255;
  const s = t < 0.5 ? 0.5 * Math.pow(2 * t, k) : 1 - 0.5 * Math.pow(2 * (1 - t), k);
  return s * 255;
};
const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const mix = (a, b, t) => a + (b - a) * t;

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [h, s, l];
}
function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

// Highlights roll off gently above this level, so the ivory shawl keeps its embroidery instead of clipping.
const softTop = (v, knee = 196, k = 0.72) => (v > knee ? knee + (v - knee) * k : v);

const treatments = {
  // A. Editorial black and white: a blue-weighted conversion so the shirt and backdrop fall to calm greys,
  // a gentle S-curve for rich blacks, and soft highlights.
  a: (r, g, b) => {
    const y = 0.34 * r + 0.57 * g + 0.09 * b;
    const v = clamp(softTop(curve(y, 1.22)) + 2);
    return [v, v, v];
  },
  // B. Monochrome split tone: deep emerald only in the shadows, warm ivory in the highlights, neutral between.
  b: (r, g, b) => {
    const y = clamp(softTop(curve(0.34 * r + 0.57 * g + 0.09 * b, 1.18)));
    const t = y / 255;
    const shade = Math.pow(1 - t, 2.2) * 0.55; // emerald fades out by the mid-tones
    const warm = Math.pow(t, 2.4) * 0.5; // ivory only near white
    return [
      clamp(y + shade * (7 - y * 0.2) + warm * 4),
      clamp(y + shade * (30 - y * 0.12) + warm * 1),
      clamp(y + shade * (22 - y * 0.15) - warm * 8),
    ];
  },
  // C. Muted natural colour: blues pulled to neutral, everything else quieter, highlights softened.
  c: (r, g, b) => {
    let [h, s, l] = rgbToHsl(r, g, b);
    const blue = h > 180 && h < 260 ? Math.max(0, 1 - Math.abs(h - 220) / 40) : 0;
    s *= mix(0.62, 0.03, Math.min(1, blue * 1.6));
    const [nr, ng, nb] = hslToRgb(h, s, l);
    return [clamp(softTop(nr) + 3), clamp(softTop(ng) + 1), clamp(softTop(nb) - 3)];
  },
};

async function render(key) {
  const { data, info } = await sharp(SRC).extract(CROP).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.alloc(data.length);
  const fn = treatments[key];
  for (let i = 0; i < data.length; i += 3) {
    const [r, g, b] = fn(data[i], data[i + 1], data[i + 2]);
    out[i] = r; out[i + 1] = g; out[i + 2] = b;
  }
  return sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } });
}

const args = process.argv.slice(2);
if (args[0] === '--compare') {
  const dir = args[1];
  mkdirSync(dir, { recursive: true });
  await sharp(SRC).extract(CROP).resize(560).jpeg({ quality: 88 }).toFile(join(dir, 'founder-0-original.jpg'));
  for (const k of Object.keys(treatments)) {
    await (await render(k)).resize(560).jpeg({ quality: 88 }).toFile(join(dir, `founder-${k}.jpg`));
  }
  console.log('treatments written to', dir);
} else {
  const base = await (await render(CHOSEN)).png().toBuffer();
  for (const w of [420, 640, 840]) {
    const h = Math.round((w * 5) / 4);
    await sharp(base).resize(w, h).webp({ quality: 82 }).toFile(join(OUT, `founder-portrait-${w}.webp`));
  }
  const info = await sharp(base).resize(840, 1050).jpeg({ quality: 84, mozjpeg: true }).toFile(join(OUT, 'founder-portrait.jpg'));
  console.log(`treatment ${CHOSEN.toUpperCase()} written: founder-portrait-{420,640,840}.webp and founder-portrait.jpg (${Math.round(info.size / 1024)} KB)`);
}
