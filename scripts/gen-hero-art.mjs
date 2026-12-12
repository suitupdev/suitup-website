// Generates src/components/home/HeroArt.astro: an isometric assembly of application layers.
// Run with `node scripts/gen-hero-art.mjs` after changing the geometry, then commit the output.
//
// Layers, bottom to top: infrastructure (machined base), data (translucent glass), security (emerald),
// application (a tray holding the product's modules). Plates are held apart by collared pins, like an
// assembly drawing. Each layer settles onto the one below; the circuit traces draw in last.
import { writeFile } from 'node:fs/promises';

const C = Math.cos(Math.PI / 6);
const iso = (x, y, z) => [(x - y) * C, (x + y) * 0.5 - z];
const f = (n) => n.toFixed(1);
const pt = ([X, Y]) => `${f(X)},${f(Y)}`;
const poly = (pts) => pts.map((p) => pt(iso(...p))).join(' ');

const INK = '#111311';
const EM = '#12684f';
const tones = {
  ivory: { top: '#f4f4ee', left: '#d7dad1', right: '#e6e8e0', bevelBack: '#fbfbf7', bevelFront: '#e9ebe3' },
  white: { top: '#ffffff', left: '#e0e3db', right: '#eef0ea', bevelBack: '#ffffff', bevelFront: '#f1f2ed' },
  emerald: { top: '#12684f', left: '#052a21', right: '#0a4a3a', bevelBack: '#1d7a5e', bevelFront: '#0e5843' },
  glass: { top: '#e3ede8', left: '#c4d4cc', right: '#d5e2db', op: 0.62 },
};
const edge = (o = 0.5, w = 0.8) => `stroke="${INK}" stroke-opacity="${o}" stroke-width="${w}" stroke-linejoin="round"`;
const polygon = (pts, fill, extra = '') => `<polygon points="${poly(pts)}" fill="${fill}" ${extra}/>`;

/** Horizontal circle at (x, y, z) projected: an axis-aligned ellipse. */
const ell = (x, y, z, r, attrs) => {
  const [X, Y] = iso(x, y, z);
  return `<ellipse cx="${f(X)}" cy="${f(Y)}" rx="${f(r * 1.2247)}" ry="${f(r * 0.7071)}" ${attrs}/>`;
};

/**
 * A box centred on (cx, cy) from z to z + h, with an optional chamfer of size b on its top edge.
 * Visible faces only: front-left (y = y1), front-right (x = x1), bevels, top.
 */
function box({ cx = 0, cy = 0, hw, hd, z, h, tone, b = 0, o = 0.5 }) {
  const c = tones[tone];
  const x0 = cx - hw, x1 = cx + hw, y0 = cy - hd, y1 = cy + hd;
  const zA = z + h - b, zB = z + h;
  const e = edge(o);
  const out = [
    polygon([[x0, y1, z], [x1, y1, z], [x1, y1, zA], [x0, y1, zA]], c.left, e),
    polygon([[x1, y0, z], [x1, y1, z], [x1, y1, zA], [x1, y0, zA]], c.right, e),
  ];
  if (b) {
    const i0x = x0 + b, i1x = x1 - b, i0y = y0 + b, i1y = y1 - b;
    const thin = edge(o * 0.6, 0.6);
    out.push(
      polygon([[x0, y0, zA], [x1, y0, zA], [i1x, i0y, zB], [i0x, i0y, zB]], c.bevelBack, thin),
      polygon([[x0, y0, zA], [x0, y1, zA], [i0x, i1y, zB], [i0x, i0y, zB]], c.bevelBack, thin),
      polygon([[x0, y1, zA], [x1, y1, zA], [i1x, i1y, zB], [i0x, i1y, zB]], c.bevelFront, thin),
      polygon([[x1, y0, zA], [x1, y1, zA], [i1x, i1y, zB], [i1x, i0y, zB]], c.bevelFront, thin),
      polygon([[i0x, i0y, zB], [i1x, i0y, zB], [i1x, i1y, zB], [i0x, i1y, zB]], c.top, thin),
    );
  } else {
    out.push(polygon([[x0, y0, zB], [x1, y0, zB], [x1, y1, zB], [x0, y1, zB]], c.top, e));
  }
  return out.join('');
}

/** A translucent box: hidden back edges drawn faintly, then the three visible faces at reduced opacity. */
function glassBox({ cx = 0, cy = 0, hw, hd, z, h, inner = '', op }) {
  const c = { ...tones.glass, op: op ?? tones.glass.op };
  const x0 = cx - hw, x1 = cx + hw, y0 = cy - hd, y1 = cy + hd, z1 = z + h;
  const hidden = [
    [[x0, y0, z], [x1, y0, z]],
    [[x0, y0, z], [x0, y1, z]],
    [[x0, y0, z], [x0, y0, z1]],
  ]
    .map(([a, b2]) => {
      const [X1, Y1] = iso(...a), [X2, Y2] = iso(...b2);
      return `<line x1="${f(X1)}" y1="${f(Y1)}" x2="${f(X2)}" y2="${f(Y2)}"/>`;
    })
    .join('');
  const e = `stroke="${EM}" stroke-opacity="0.55" stroke-width="0.8" stroke-linejoin="round"`;
  // Specular line just inside the two front top edges.
  const [s1, s2, s3] = [iso(x0 + 3, y1 - 2, z1), iso(x1 - 2, y1 - 2, z1), iso(x1 - 2, y0 + 3, z1)];
  return [
    `<g stroke="${EM}" stroke-opacity="0.28" stroke-width="0.6" stroke-dasharray="2 3">${hidden}</g>`,
    inner,
    polygon([[x0, y1, z], [x1, y1, z], [x1, y1, z1], [x0, y1, z1]], c.left, `fill-opacity="${c.op}" ${e}`),
    polygon([[x1, y0, z], [x1, y1, z], [x1, y1, z1], [x1, y0, z1]], c.right, `fill-opacity="${c.op}" ${e}`),
    polygon([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c.top, `fill-opacity="${c.op - 0.12}" ${e}`),
    `<polyline points="${pt(s1)} ${pt(s2)} ${pt(s3)}" fill="none" stroke="#fff" stroke-opacity="0.9" stroke-width="1"/>`,
  ].join('');
}

/** Soft shadow of a footprint on the plane z, offset away from a light at the upper left. */
const shadow = ({ cx = 0, cy = 0, hw, hd, z, spread, opacity, blur }) =>
  `<polygon points="${poly([
    [cx - hw + spread * 0.4, cy - hd + spread * 0.4, z],
    [cx + hw + spread, cy - hd + spread * 0.4, z],
    [cx + hw + spread, cy + hd + spread, z],
    [cx - hw + spread * 0.4, cy + hd + spread, z],
  ])}" fill="${INK}" fill-opacity="${opacity}" filter="url(#ha-${blur})"/>`;

/** Two-layer shadow: a tight contact shadow and a wide, faint ambient one. */
const shadows = (fp, z, scale = 1) =>
  shadow({ ...fp, z, spread: 14 * scale, opacity: 0.07, blur: 'amb' }) +
  shadow({ ...fp, z, spread: 2.5 * scale, opacity: 0.16, blur: 'con' });

/** Fine parallel lines engraved across part of a top face: the pinstripe motif. */
function hatch({ x0, x1, y0, y1, z, step = 8, o = 0.16 }) {
  const out = [];
  for (let y = y0; y <= y1; y += step) {
    const [X1, Y1] = iso(x0, y, z), [X2, Y2] = iso(x1, y, z);
    out.push(`<line x1="${f(X1)}" y1="${f(Y1)}" x2="${f(X2)}" y2="${f(Y2)}"/>`);
  }
  return `<g stroke="${INK}" stroke-opacity="${o}" stroke-width="0.6">${out.join('')}</g>`;
}

const line3 = (a, b, attrs) => {
  const [X1, Y1] = iso(...a), [X2, Y2] = iso(...b);
  return `<line x1="${f(X1)}" y1="${f(Y1)}" x2="${f(X2)}" y2="${f(Y2)}" ${attrs}/>`;
};

/** A countersunk bolt head on a top face. */
const bolt = (x, y, z) =>
  ell(x, y, z, 5.5, `fill="#fbfbf7" ${edge(0.45, 0.7)}`) +
  ell(x, y, z + 0.6, 3.4, `fill="#e3e5dd" stroke="none"`) +
  line3([x - 2.6, y + 2.6, z + 0.6], [x + 2.6, y - 2.6, z + 0.6], `stroke="${INK}" stroke-opacity="0.45" stroke-width="0.8"`);

/** A pin between two plates: collar on the lower face, a thin cylinder up to the underside above. */
function pin(x, y, zLow, zHigh) {
  const r = 2.4, rx = r * 1.2247, ry = r * 0.7071;
  const [X, Yl] = iso(x, y, zLow);
  const [, Yh] = iso(x, y, zHigh);
  return [
    ell(x, y, zLow, 7, `fill="#fff" fill-opacity="0.9" stroke="${EM}" stroke-width="0.9"`),
    ell(x, y, zLow + 1.6, 4.4, `fill="none" stroke="${EM}" stroke-opacity="0.5" stroke-width="0.6"`),
    `<path d="M${f(X - rx)},${f(Yh)} V${f(Yl - 1.6)} A${f(rx)},${f(ry)} 0 0 0 ${f(X + rx)},${f(Yl - 1.6)} V${f(Yh)} Z" fill="${EM}"/>`,
    `<path d="M${f(X - rx * 0.25)},${f(Yh + 1)} V${f(Yl - 2)}" stroke="#fff" stroke-opacity="0.5" stroke-width="0.6"/>`,
  ].join('');
}
const pins = (lower, upper) => {
  const k = upper.hw - 20;
  return [[-k, -k], [k, -k], [-k, k], [k, k]].map(([x, y]) => pin(x, y, lower.zTop, upper.z)).join('');
};

const clipTop = (id, hw, z, inset = 0) =>
  `<clipPath id="${id}"><polygon points="${poly([
    [-hw + inset, -hw + inset, z],
    [hw - inset, -hw + inset, z],
    [hw - inset, hw - inset, z],
    [-hw + inset, hw - inset, z],
  ])}"/></clipPath>`;

// Geometry (assembled positions).
const GAP = 38;
const L = {};
let z = 0;
const plate = (name, hw, t, lift) => {
  L[name] = { name, hw, z, t, zTop: z + t, lift };
  z = z + t + GAP;
};
plate('infrastructure', 206, 24, 0);
plate('data', 192, 10, 40);
plate('security', 180, 9, 84);
plate('application', 168, 16, 130);

const defs = [
  `<filter id="ha-amb" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="11"/></filter>`,
  `<filter id="ha-con" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.4"/></filter>`,
  clipTop('ha-c0', 206, L.infrastructure.zTop, 4),
  clipTop('ha-c2', 180, L.security.zTop),
];
const layers = [];

// 0. Infrastructure: a machined base with a chamfered edge, vents, bolts and an engraved strip.
{
  const P = L.infrastructure, hw = P.hw, zt = P.zTop;
  const vents = [];
  for (let y = 60; y <= 170; y += 11) {
    vents.push(line3([hw, y, P.z + 7], [hw, y, P.z + 15], ''));
  }
  const ticks = [];
  for (let x = -hw + 30; x <= hw - 30; x += 22) {
    ticks.push(line3([x, hw, P.z + 12], [x, hw, P.z + 14], ''));
  }
  layers.push([
    box({ hw, hd: hw, z: P.z, h: P.t, tone: 'ivory', b: 4 }),
    `<g stroke="${INK}" stroke-opacity="0.4" stroke-width="1.3" stroke-linecap="round">${vents.join('')}</g>`,
    `<g stroke="${INK}" stroke-opacity="0.22" stroke-width="0.6">${ticks.join('')}</g>`,
    hatch({ x0: -hw + 22, x1: hw - 22, y0: hw - 70, y1: hw - 22, z: zt }),
    line3([-hw + 22, hw - 78, zt], [hw - 22, hw - 78, zt], `stroke="${INK}" stroke-opacity="0.3" stroke-width="0.7"`),
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => bolt(sx * (hw - 14), sy * (hw - 14), zt)).join(''),
    `<g clip-path="url(#ha-c0)">${shadow({ hw: L.data.hw, hd: L.data.hw, z: zt, spread: 18, opacity: 0.06, blur: 'amb' })}</g>`,
    pins(P, L.data),
  ]);
}

// 1. Data: a translucent glass plate with faint record lines; the base shows through it.
{
  const P = L.data, hw = P.hw, zt = P.zTop;
  const rows = [];
  for (let y = -hw + 34; y <= hw - 34; y += 26) {
    rows.push(line3([-hw + 22, y, zt], [hw - 22, y, zt], ''));
  }
  layers.push([
    glassBox({ hw, hd: hw, z: P.z, h: P.t }),
    `<g stroke="${EM}" stroke-opacity="0.3" stroke-width="0.6">${rows.join('')}</g>`,
    line3([-hw + 60, -hw + 22, zt], [-hw + 60, hw - 22, zt], `stroke="${EM}" stroke-opacity="0.3" stroke-width="0.6"`),
    pins(P, L.security),
  ]);
}

// 2. Security: an emerald plate with an engraved inner rim and corner marks.
{
  const P = L.security, hw = P.hw, zt = P.zTop, k = hw - 12;
  const corner = (sx, sy) =>
    line3([sx * k, sy * k, zt], [sx * (k - 16), sy * k, zt], '') + line3([sx * k, sy * k, zt], [sx * k, sy * (k - 16), zt], '');
  layers.push([
    box({ hw, hd: hw, z: P.z, h: P.t, tone: 'emerald', b: 2.5, o: 0.6 }),
    `<polygon points="${poly([[-k + 8, -k + 8, zt], [k - 8, -k + 8, zt], [k - 8, k - 8, zt], [-k + 8, k - 8, zt]])}" fill="none" stroke="#8fc2ae" stroke-opacity="0.45" stroke-width="0.7"/>`,
    `<g stroke="#cfe5dc" stroke-opacity="0.8" stroke-width="1">${[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => corner(a, b)).join('')}</g>`,
    `<g clip-path="url(#ha-c2)">${shadow({ hw: L.application.hw, hd: L.application.hw, z: zt, spread: 16, opacity: 0.12, blur: 'amb' })}</g>`,
    pins(P, L.application),
  ]);
}

// 3. Application: a tray with a raised lip; modules sit on its floor, joined by circuit traces.
const A = L.application;
const lip = 7, floor = A.zTop - 4, k = A.hw - lip;
{
  const hw = A.hw, zt = A.zTop;
  const e = edge(0.45, 0.7);
  layers.push([
    box({ hw, hd: hw, z: A.z, h: A.t, tone: 'white', b: 2 }),
    // Recessed floor and the two far inner walls of the lip.
    polygon([[-k, -k, floor], [k, -k, floor], [k, k, floor], [-k, k, floor]], '#f5f6f1', e),
    polygon([[-k, -k, floor], [k, -k, floor], [k, -k, zt], [-k, -k, zt]], '#e4e7df', e),
    polygon([[-k, -k, floor], [-k, k, floor], [-k, k, zt], [-k, -k, zt]], '#eceee7', e),
  ]);
}

// Modules on the tray floor, drawn back to front.
const M = 38, G = 16, O = -20;
const at = (i, j) => ({ cx: O + (i ? M + G / 2 : -(M + G / 2)), cy: O + (j ? M + G / 2 : -(M + G / 2)) });
const modules = [
  { ...at(0, 0), hw: M, hd: M, h: 16, tone: 'ivory', b: 2 },
  { ...at(1, 0), hw: M, hd: M, h: 32, tone: 'white', b: 2 },
  { ...at(0, 1), hw: M, hd: M, h: 22, tone: 'white', b: 2 },
  { ...at(1, 1), hw: M, hd: M, h: 42, glass: true },
  { cx: 116, cy: O, hw: 11, hd: 2 * M + G / 2, h: 9, tone: 'ivory', b: 1.5 },
  { cx: O, cy: 116, hw: 2 * M + G / 2, hd: 11, h: 9, tone: 'ivory', b: 1.5 },
].sort((a, b) => a.cx + a.hw + a.cy + a.hd - (b.cx + b.hw + b.cy + b.hd));

// Circuit traces on the tray floor, with round terminals at each end.
const zt = floor + 0.1;
const traces = [
  [[68, -66], [101, -66]],
  [[-66, 68], [-66, 101]],
  [[84, 72], [84, 132], [140, 132]],
];
const traceSvg = traces
  .map((tr) => {
    const d = tr.map((p, i) => `${i ? 'L' : 'M'}${pt(iso(p[0], p[1], zt))}`).join(' ');
    const [a, b] = [tr[0], tr[tr.length - 1]];
    return (
      `<path class="ha-trace" pathLength="1" d="${d}" fill="none" stroke="${EM}" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/>` +
      ell(a[0], a[1], zt, 2.6, `fill="#fff" stroke="${EM}" stroke-width="1"`) +
      ell(b[0], b[1], zt, 2.6, `fill="${EM}"`)
    );
  })
  .join('');

layers[3].push(`<g class="ha-traces">${traceSvg}</g>`);
for (const m of modules) layers[3].push(shadows(m, floor, m.glass ? 1.3 : 1));

const moduleSvg = modules
  .map((m) => {
    if (!m.glass) return box({ ...m, z: floor });
    const core = box({ cx: m.cx, cy: m.cy, hw: 16, hd: 16, z: floor, h: 26, tone: 'emerald', b: 2, o: 0.6 });
    return glassBox({ ...m, z: floor, inner: core, op: 0.4 });
  })
  .join('');

const parts = [
  shadow({ hw: 206, hd: 206, z: -6, spread: 30, opacity: 0.12, blur: 'amb' }),
  shadow({ hw: 206, hd: 206, z: 0, spread: 3, opacity: 0.2, blur: 'con' }),
  ...layers.map((body, i) => `<g class="ha-layer" style="--i:${i};--lift:${[0, 40, 84, 130][i]}">${body.join('')}</g>`),
  `<g class="ha-layer" style="--i:4;--lift:190">${moduleSvg}</g>`,
];

// Bounds from the actual geometry.
const top = floor + 42;
const xs = [], ys = [];
for (const [x, y] of [[-206, -206], [206, -206], [206, 206], [-206, 206]]) {
  for (const zz of [-14, 0]) {
    const [X, Y] = iso(x, y, zz);
    xs.push(X);
    ys.push(Y);
  }
}
const [, topY] = iso(-A.hw, -A.hw, A.zTop);
const [, glassTop] = iso(at(1, 1).cx - M, at(1, 1).cy - M, top);
const pad = 24;
const minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad + 20;
const minY = Math.min(topY, glassTop) - pad, maxY = Math.max(...ys) + pad + 10;
const vb = `${minX.toFixed(0)} ${minY.toFixed(0)} ${(maxX - minX).toFixed(0)} ${(maxY - minY).toFixed(0)}`;
const [vw, vh] = [Math.round(maxX - minX), Math.round(maxY - minY)];

const svg = `<svg class="hero-art" viewBox="${vb}" width="${vw}" height="${vh}" role="img" aria-labelledby="ha-title">
  <title id="ha-title">Four layers of an application, from infrastructure and data to security and the product's components, assembled into one precise object.</title>
  <defs>${defs.join('')}</defs>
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
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  @media (prefers-reduced-motion: no-preference) {
    .hero-art :global(.ha-layer) {
      animation: ha-settle 0.9s var(--ease-out) both;
      animation-delay: calc(var(--i) * 110ms + 150ms);
    }
    .hero-art :global(.ha-trace) {
      stroke-dasharray: 1;
      animation: ha-draw 0.7s var(--ease) both;
      animation-delay: 1.15s;
    }
  }
  @keyframes ha-settle {
    from {
      transform: translateY(calc(var(--lift) * -0.55px));
    }
  }
  @keyframes ha-draw {
    from {
      stroke-dashoffset: 1;
    }
  }
</style>
`;

await writeFile(new URL('../src/components/home/HeroArt.astro', import.meta.url), astro);
console.log('HeroArt.astro written', vb, svg.length, 'bytes');
