// Generates src/components/home/HeroArt.astro: an isometric assembly of application layers.
// Run with `node scripts/gen-hero-art.mjs` after changing the geometry, then commit the output.
//
// Layers, bottom to top: infrastructure, data, security (emerald), application, components.
// Each layer settles onto the one below; a stitched seam appears once everything is aligned.
import { writeFile } from 'node:fs/promises';

const C = Math.cos(Math.PI / 6);
const S = 0.5;
const iso = (x, y, z) => [(x - y) * C, (x + y) * S - z];
const pt = ([X, Y]) => `${X.toFixed(1)},${Y.toFixed(1)}`;
const poly = (pts) => pts.map((p) => pt(iso(...p))).join(' ');

const INK = '#111311';
const palette = {
  ivory: { top: '#f4f4ee', left: '#d9dcd3', right: '#e7e9e1' },
  white: { top: '#ffffff', left: '#e1e4dc', right: '#eef0ea' },
  emerald: { top: '#12684f', left: '#062f25', right: '#0a4c3c' },
};

/** A box centred on (cx, cy), from z to z + h. Returns side faces then top. */
function box({ cx = 0, cy = 0, hw, hd, z, h, tone, stroke = 0.8 }) {
  const c = palette[tone];
  const x0 = cx - hw, x1 = cx + hw, y0 = cy - hd, y1 = cy + hd, z1 = z + h;
  const line = `stroke="${INK}" stroke-opacity="0.55" stroke-width="${stroke}" stroke-linejoin="round"`;
  return [
    // front-left face (y = y1)
    `<polygon points="${poly([[x0, y1, z], [x1, y1, z], [x1, y1, z1], [x0, y1, z1]])}" fill="${c.left}" ${line}/>`,
    // front-right face (x = x1)
    `<polygon points="${poly([[x1, y0, z], [x1, y1, z], [x1, y1, z1], [x1, y0, z1]])}" fill="${c.right}" ${line}/>`,
    // top
    `<polygon points="${poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]])}" fill="${c.top}" ${line}/>`,
  ].join('');
}

/** Soft contact shadow of a footprint, cast onto the surface at height z. */
const shadow = ({ cx = 0, cy = 0, hw, hd, z, spread = 6, opacity = 0.07 }) =>
  `<polygon points="${poly([
    [cx - hw + spread, cy - hd + spread, z],
    [cx + hw + spread * 2, cy - hd + spread, z],
    [cx + hw + spread * 2, cy + hd + spread * 2, z],
    [cx - hw + spread, cy + hd + spread * 2, z],
  ])}" fill="${INK}" fill-opacity="${opacity}" filter="url(#ha-soft)"/>`;

/** Fine parallel lines engraved across a top face: the recurring pinstripe motif. */
function hatch({ hw, hd, z, step = 9, inset = 10 }) {
  const out = [];
  for (let y = -hd + inset; y <= hd - inset; y += step) {
    out.push(`<line x1="${pt(iso(-hw + inset, y, z)).split(',')[0]}" y1="${pt(iso(-hw + inset, y, z)).split(',')[1]}" x2="${pt(iso(hw - inset, y, z)).split(',')[0]}" y2="${pt(iso(hw - inset, y, z)).split(',')[1]}"/>`);
  }
  return `<g stroke="${INK}" stroke-opacity="0.16" stroke-width="0.6">${out.join('')}</g>`;
}

/** A dashed seam inset around a top face. */
const seam = ({ hw, hd, z, inset = 12 }) =>
  `<polygon class="ha-seam" points="${poly([
    [-hw + inset, -hd + inset, z],
    [hw - inset, -hd + inset, z],
    [hw - inset, hd - inset, z],
    [-hw + inset, hd - inset, z],
  ])}" fill="none" stroke="#12684f" stroke-width="1.4" stroke-dasharray="6 5"/>`;

// Geometry (assembled positions). Plates are held apart by alignment pins, like an assembly drawing.
const GAP = 36;
const layers = [];
let z = 0;
const plate = (name, hw, t, tone, lift) => {
  const zTop = z + t;
  layers.push({ name, hw, z, t, zTop, tone, lift });
  z = zTop + GAP;
};
plate('infrastructure', 206, 18, 'ivory', 0);
plate('data', 192, 12, 'white', 40);
plate('security', 180, 10, 'emerald', 84);
plate('application', 168, 14, 'white', 130);
const app = layers[3];

// Modules on the application layer: a disciplined grid, drawn back to front.
const zc = app.zTop;
const M = 40, G = 16; // module half-size and gap
const components = [
  { cx: -(M + G / 2) - 22, cy: -(M + G / 2) - 22, hw: M, hd: M, h: 16, tone: 'ivory' },
  { cx: M + G / 2 - 22, cy: -(M + G / 2) - 22, hw: M, hd: M, h: 30, tone: 'white' },
  { cx: -(M + G / 2) - 22, cy: M + G / 2 - 22, hw: M, hd: M, h: 22, tone: 'white' },
  { cx: M + G / 2 - 22, cy: M + G / 2 - 22, hw: M, hd: M, h: 40, tone: 'emerald' },
  { cx: 118, cy: -22, hw: 12, hd: 2 * M + G / 2, h: 10, tone: 'ivory' },
  { cx: -22, cy: 118, hw: 2 * M + G / 2, hd: 12, h: 10, tone: 'ivory' },
].sort((a, b) => a.cx + a.hw + a.cy + a.hd - (b.cx + b.hw + b.cy + b.hd));

/** Alignment pins from one plate's top to the next plate's underside. */
function pins(lower, upper) {
  const k = upper.hw - 16;
  return `<g stroke="#12684f" stroke-width="1.1">${[[-k, -k], [k, -k], [k, k], [-k, k]]
    .map(([x, y]) => {
      const [X1, Y1] = iso(x, y, lower.zTop);
      const [, Y2] = iso(x, y, upper.z);
      return `<line x1="${X1.toFixed(1)}" y1="${Y1.toFixed(1)}" x2="${X1.toFixed(1)}" y2="${Y2.toFixed(1)}"/><circle cx="${X1.toFixed(1)}" cy="${Y1.toFixed(1)}" r="1.8" fill="#12684f" stroke="none"/>`;
    })
    .join('')}</g>`;
}

const parts = [];
parts.push(shadow({ hw: 206, hd: 206, z: -4, spread: 16, opacity: 0.14 }));

layers.forEach((L, i) => {
  const body = [box({ hw: L.hw, hd: L.hw, z: L.z, h: L.t, tone: L.tone })];
  if (L.name === 'infrastructure') body.push(hatch({ hw: L.hw, hd: L.hw, z: L.zTop }));
  if (L.name === 'application') body.push(seam({ hw: L.hw, hd: L.hw, z: L.zTop, inset: 10 }));
  const above = layers[i + 1];
  if (above) {
    body.push(shadow({ hw: above.hw, hd: above.hw, z: L.zTop, spread: 8 }));
    body.push(pins(L, above));
  }
  if (L.name === 'application') {
    for (const c of components) body.push(shadow({ ...c, z: zc, spread: 4 }));
  }
  parts.push(`<g class="ha-layer" style="--i:${i};--lift:${L.lift}">${body.join('')}</g>`);
});

parts.push(
  `<g class="ha-layer" style="--i:4;--lift:190">${components.map((c) => box({ ...c, z: zc })).join('')}</g>`,
);

// Bounds from the actual geometry.
const top = zc + 40;
const xs = [], ys = [];
for (const [x, y] of [[-206, -206], [206, -206], [206, 206], [-206, 206]]) {
  for (const zz of [-12, top]) {
    const [X, Y] = iso(x, y, zz);
    xs.push(X);
    ys.push(Y);
  }
}
const [, topY] = iso(-122, -122, top);
const pad = 20;
const minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad;
const minY = topY - pad, maxY = Math.max(...ys) + pad;
const vb = `${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}`;
const [vw, vh] = [Math.round(maxX - minX), Math.round(maxY - minY)];

const svg = `<svg class="hero-art" viewBox="${vb}" width="${vw}" height="${vh}" role="img" aria-labelledby="ha-title">
  <title id="ha-title">Four layers of an application, from infrastructure to the product's components, assembled into one precise object.</title>
  <defs><filter id="ha-soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5"/></filter></defs>
  ${parts.join('\n  ')}
</svg>`;

const astro = `---
/**
 * Signature hero artwork. GENERATED by scripts/gen-hero-art.mjs: edit the script, not this file.
 * Static, it reads as a finished assembly; with motion allowed, the layers settle into place once.
 */
---

${svg}

<style>
  .hero-art {
    width: 100%;
    height: auto;
    overflow: visible;
  }
  @media (prefers-reduced-motion: no-preference) {
    .hero-art :global(.ha-layer) {
      animation: ha-settle 0.8s var(--ease-out) both;
      animation-delay: calc(var(--i) * 110ms + 150ms);
    }
    .hero-art :global(.ha-seam) {
      animation: ha-stitch 0.5s var(--ease) both;
      animation-delay: 1.2s;
    }
  }
  @keyframes ha-settle {
    from {
      transform: translateY(calc(var(--lift) * -0.55px));
    }
  }
  @keyframes ha-stitch {
    from {
      opacity: 0;
      stroke-dashoffset: 22;
    }
  }
</style>
`;

await writeFile(new URL('../src/components/home/HeroArt.astro', import.meta.url), astro);
console.log('HeroArt.astro written', vb, svg.length, 'bytes');
