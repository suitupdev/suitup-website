// Generates src/components/home/HeroArt.astro: the hero's engineering drawing.
// Run with `node scripts/gen-hero-drawing.mjs` after changing the geometry, then commit the output.
//
// A sectional drawing, in the manner of a patent figure, of one request passing through an assembly.
// Four mechanisms stand for the safeguards a request meets on its way through:
//   a perforated screen        validation: malformed input stops at the edge
//   a pin-tumbler lock         authorisation: only the right key lifts every pin to the shear line
//   a ball check valve         idempotency: flow passes one way, a retry cannot run twice
//   a pressure gauge on a tap  monitoring: the reading is visible before anything fails
// Conventions: 45-degree hatching on cut walls, a dash-dot centreline, bolted flange joints,
// emerald only on the safeguard itself.
//
// Everything is drawn in local coordinates (x along the flow, y across it, centreline at y = 0, up negative),
// then placed twice: a wide drawing, and a tall one for phones (the same assembly transposed, shorter).
import { writeFile } from 'node:fs/promises';

const INK = '#111311';
const EM = '#12684f'; // --brand-line in src/styles/tokens.css
const MUTED = '#555b55';
const f = (n) => (Math.round(n * 10) / 10).toString();

const RI = 30; // bore radius
const RO = 54; // pipe outer radius
const W = { outline: 1.25, fine: 0.7 };

const stroke = (w = W.outline, c = INK, o = 1) => `stroke="${c}" stroke-width="${w}"${o < 1 ? ` stroke-opacity="${o}"` : ''}`;
const rect = (x0, y0, x1, y1, attrs) =>
  `<rect x="${f(Math.min(x0, x1))}" y="${f(Math.min(y0, y1))}" width="${f(Math.abs(x1 - x0))}" height="${f(Math.abs(y1 - y0))}" ${attrs}/>`;
const line = (x1, y1, x2, y2, attrs) => `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" ${attrs}/>`;
const poly = (pts, attrs) => `<polygon points="${pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ')}" ${attrs}/>`;
const path = (d, attrs) => `<path d="${d}" ${attrs}/>`;
const HATCH = `fill="url(#hd-hatch)" ${stroke()}`;
const SOLID = `fill="#fafaf7" ${stroke()}`;
const PART = `fill="#ffffff" ${stroke()}`;

/** A length of pipe in section: two hatched walls. */
const pipe = (x0, x1, ro = RO) => rect(x0, -ro, x1, -RI, HATCH) + rect(x0, RI, x1, ro, HATCH);

/** A flange in section with a through-bolt above and below the bore. */
function flange(x, t = 14, h = RO + 34) {
  const bolt = (y) =>
    rect(x - 9, y - 3, x + t + 9, y + 3, PART) + // shank
    rect(x - 15, y - 7, x - 9, y + 7, PART) + // head
    rect(x + t + 9, y - 7, x + t + 15, y + 7, PART) + // nut
    line(x - 15, y, x + t + 15, y, stroke(W.fine, INK, 0.5) + ' stroke-dasharray="3 2"');
  return rect(x, -h, x + t, -RI, HATCH) + rect(x, RI, x + t, h, HATCH) + bolt(-(RO + 18)) + bolt(RO + 18);
}
/** Two flanges bolted face to face, with a gasket between. */
const joint = (x, t = 13) => {
  const h = RO + 34;
  return (
    rect(x, -h, x + t, -RI, HATCH) + rect(x + t + 2, -h, x + 2 * t + 2, -RI, HATCH) +
    rect(x, RI, x + t, h, HATCH) + rect(x + t + 2, RI, x + 2 * t + 2, h, HATCH) +
    rect(x + t, -h + 6, x + t + 2, -RI, `fill="${INK}"`) + rect(x + t, RI, x + t + 2, h - 6, `fill="${INK}"`) +
    [-(RO + 18), RO + 18]
      .map(
        (y) =>
          rect(x - 9, y - 3, x + 2 * t + 11, y + 3, PART) +
          rect(x - 15, y - 7, x - 9, y + 7, PART) +
          rect(x + 2 * t + 11, y - 7, x + 2 * t + 17, y + 7, PART) +
          line(x - 15, y, x + 2 * t + 17, y, stroke(W.fine, INK, 0.5) + ' stroke-dasharray="3 2"'),
      )
      .join('')
  );
};

/** Validation: a perforated plate across the bore, held in a removable cap. */
function screen(x) {
  const t = 8;
  const holes = [];
  for (let y = -RI + 5; y < RI - 4; y += 8) holes.push(rect(x - t / 2, y, x + t / 2, y + 4, `fill="#fafaf7" stroke="none"`));
  const cap = rect(x - 22, -RO - 30, x + 22, -RO, HATCH) + rect(x - 14, -RO - 42, x + 14, -RO - 30, PART);
  const knurl = [];
  for (let k = -10; k <= 10; k += 4) knurl.push(line(x + k, -RO - 42, x + k, -RO - 30, stroke(W.fine, INK, 0.6)));
  return (
    cap + knurl.join('') +
    rect(x - t / 2, -RO - 2, x + t / 2, RI, `fill="${EM}" stroke="${EM}" stroke-width="1"`) +
    rect(x - t / 2, -RO - 2, x + t / 2, -RI, `fill="${EM}"`) +
    holes.join('')
  );
}

/** Authorisation: a pin-tumbler lock above the bore. The key's cuts lift every pin pair to the shear line. */
function lock(x0, n = 5, pitch = 26) {
  const x1 = x0 + (n - 1) * pitch;
  const top = -RO - 66;
  const lengths = [14, 22, 10, 18, 12];
  const housing = rect(x0 - 26, top, x1 + 26, -RO, HATCH);
  const parts = [];
  const keyTop = [];
  for (let i = 0; i < n; i++) {
    const cx = x0 + i * pitch;
    const L = lengths[i % lengths.length];
    parts.push(rect(cx - 6, top + 8, cx + 6, -RI, `fill="#fafaf7" ${stroke(W.fine)}`)); // chamber
    // spring
    const sTop = top + 10, sBot = -RI - 26;
    let d = `M${f(cx)},${f(sTop)}`;
    const coils = 6;
    for (let k = 1; k <= coils * 2; k++) d += ` L${f(cx + (k % 2 ? 4.5 : -4.5))},${f(sTop + ((sBot - sTop) * k) / (coils * 2))}`;
    d += ` L${f(cx)},${f(sBot)}`;
    parts.push(path(d, `fill="none" ${stroke(W.fine)}`));
    parts.push(rect(cx - 5, sBot, cx + 5, -RI, PART)); // driver pin
    parts.push(path(`M${f(cx - 5)},${f(-RI)} V${f(-RI + L - 2.5)} L${f(cx - 2.5)},${f(-RI + L)} H${f(cx + 2.5)} L${f(cx + 5)},${f(-RI + L - 2.5)} V${f(-RI)} Z`, PART)); // key pin, its 90-degree tip seated in the cut
    keyTop.push([cx, -RI + L]);
  }
  // The key blade, drawn like a machinist's profile: a 90-degree V cut under each pin, with a small
  // flat root where the pin tip rests, ridges where neighbouring cuts meet (never above the uncut
  // blade), a stop shoulder at the bow end, a chamfered tip and two warding grooves.
  const uncut = -RI + 6; // top of the blade before any cut
  const bottom = 10;
  const root = 2.5; // half-width of the flat at the bottom of each cut
  const sx = x0 - 34; // shoulder
  const pts = [[x0 - 72, bottom], [x0 - 72, -RI + 1], [sx, -RI + 1], [sx, uncut]];
  const toUncut = (x, y, dir) => [x + dir * (y - uncut), uncut]; // 45-degree flank up to the blade top
  pts.push(toUncut(keyTop[0][0] - root, keyTop[0][1], -1));
  keyTop.forEach(([cx, y], i) => {
    pts.push([cx - root, y], [cx + root, y]);
    if (i < keyTop.length - 1) {
      const [nx, ny] = keyTop[i + 1];
      const a = cx + root, b = nx - root;
      const rx = (y - ny + a + b) / 2; // where the two rising flanks meet
      const ry = y - (rx - a);
      if (ry >= uncut) pts.push([rx, ry]);
      else pts.push(toUncut(a, y, 1), toUncut(b, ny, -1));
    }
  });
  const [lx, ly] = keyTop[keyTop.length - 1];
  const tipX = x1 + 34;
  pts.push(toUncut(lx + root, ly, 1), [tipX - 12, uncut], [tipX, uncut + 12], [tipX, bottom]);
  const key = path('M' + pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' L') + ' Z', `fill="#f1f2ed" ${stroke()}`);
  const grooves =
    line(x0 - 66, -2, tipX - 6, -2, stroke(W.fine, INK, 0.45)) + line(x0 - 66, 4, tipX - 4, 4, stroke(W.fine, INK, 0.45));
  const shear = line(x0 - 22, -RI, x1 + 22, -RI, `stroke="${EM}" stroke-width="2"`);
  return housing + parts.join('') + key + grooves + shear;
}

/** Idempotency: a ball check valve. The ball seats on an emerald cone; a spring holds it closed against a retry. */
function valve(x0, x1) {
  const RC = 48, RB = 72;
  const s0 = x0 + 12, s1 = x0 + 40;
  const top = [[x0, -RB], [x1, -RB], [x1, -RI], [x1 - 22, -RC], [s1, -RC], [s0, -RI], [x0, -RI]];
  const body = poly(top, HATCH) + poly(top.map(([x, y]) => [x, -y]), HATCH);
  const r = 37;
  const bx = s1 + 6, by = 0;
  const ball =
    `<circle cx="${f(bx)}" cy="${by}" r="${r}" ${PART}/>` +
    path(`M${f(bx - r * 0.55)},${f(-r * 0.62)} A${r * 0.82},${r * 0.82} 0 0 1 ${f(bx + r * 0.2)},${f(-r * 0.8)}`, `fill="none" ${stroke(W.fine, INK, 0.5)}`);
  const seat = line(s0, -RI, s1, -RC, `stroke="${EM}" stroke-width="3"`) + line(s0, RI, s1, RC, `stroke="${EM}" stroke-width="3"`);
  const ret = x1 - 34;
  const spider = rect(ret, -RC, ret + 8, RC, PART) + [-28, -10, 10, 28].map((y) => rect(ret, y - 4, ret + 8, y + 4, `fill="#fafaf7" stroke="none"`)).join('');
  const s = bx + r - 2;
  let d = `M${f(s)},0`;
  const coils = 7;
  for (let k = 1; k <= coils * 2; k++) d += ` L${f(s + ((ret - s) * k) / (coils * 2 + 1))},${k % 2 ? -26 : 26}`;
  d += ` L${f(ret)},0`;
  return body + seat + spider + path(d, `fill="none" ${stroke(W.outline)}`) + ball;
}

/** Monitoring: a gauge on a tapping, its needle in the normal range. */
function gauge(x, stem = 84, R = 50) {
  const cy = -RO - stem - R;
  const out = [];
  out.push(rect(x - 11, -RO - stem, x - 5, -RO, HATCH) + rect(x + 5, -RO - stem, x + 11, -RO, HATCH));
  out.push(rect(x - 5, -RO - stem, x + 5, -RI, `fill="#fafaf7" ${stroke(W.fine)}`));
  out.push(rect(x - 16, -RO - 14, x + 16, -RO, PART)); // hex boss
  out.push(`<circle cx="${x}" cy="${f(cy)}" r="${R}" ${PART}/><circle cx="${x}" cy="${f(cy)}" r="${R - 6}" fill="none" ${stroke(W.fine)}/>`);
  const a0 = -225, a1 = 45; // sweep, degrees (0 = east)
  for (let i = 0; i <= 30; i++) {
    const a = ((a0 + ((a1 - a0) * i) / 30) * Math.PI) / 180;
    const r1 = R - 9, r2 = i % 5 ? R - 14 : R - 19;
    out.push(line(x + r1 * Math.cos(a), cy + r1 * Math.sin(a), x + r2 * Math.cos(a), cy + r2 * Math.sin(a), stroke(i % 5 ? W.fine : 1, INK)));
  }
  // limit band near the top of the scale
  const arc = (r, b0, b1) => {
    const p = (b) => [x + r * Math.cos((b * Math.PI) / 180), cy + r * Math.sin((b * Math.PI) / 180)];
    const [sx, sy] = p(b0), [ex, ey] = p(b1);
    return `M${f(sx)},${f(sy)} A${r},${r} 0 0 1 ${f(ex)},${f(ey)}`;
  };
  out.push(path(arc(R - 11.5, 0, 45), `fill="none" stroke="${EM}" stroke-width="5"`)); // alert threshold
  const na = (-150 * Math.PI) / 180;
  out.push(path(`M${f(x - 4 * Math.cos(na))},${f(cy - 4 * Math.sin(na))} L${f(x + (R - 15) * Math.cos(na))},${f(cy + (R - 15) * Math.sin(na))}`, `stroke="${EM}" stroke-width="2.25" stroke-linecap="round"`));
  out.push(`<circle cx="${x}" cy="${f(cy)}" r="4.5" fill="${EM}"/>`);
  return { svg: out.join(''), cy, R };
}

/** The assembly at given stations along the flow. */
function assembly(st) {
  const g = gauge(st.gauge);
  const svg = [
    line(st.start - 20, 0, st.end + 20, 0, stroke(W.fine, INK, 0.55) + ' stroke-dasharray="18 4 3 4"'), // centreline
    flange(st.inlet),
    pipe(st.inlet + 14, st.j1),
    screen(st.screen),
    joint(st.j1),
    pipe(st.j1 + 28, st.j2),
    lock(st.lock),
    joint(st.j2),
    valve(st.j2 + 28, st.j3),
    joint(st.j3),
    pipe(st.j3 + 28, st.outlet),
    g.svg,
    flange(st.outlet),
    // flow in and out
    line(st.start, 0, st.inlet - 24, 0, `stroke="${INK}" stroke-width="1.25" marker-end="url(#hd-arrow)"`),
    line(st.outlet + 38, 0, st.end, 0, `stroke="${INK}" stroke-width="1.25" marker-end="url(#hd-arrow)"`),
  ].join('');
  return { svg, gauge: g };
}

// ---- Wide drawing ----
const WIDE = { start: 0, inlet: 70, screen: 200, j1: 318, lock: 462, j2: 640, j3: 902, gauge: 1020, outlet: 1110, end: 1200 };
const wide = assembly(WIDE);
const WOY = 300; // centreline height in the wide viewBox
const wideLabels = (() => {
  // A name, then one or two short lines saying what the safeguard is for.
  const T = (x, y, name, notes, anchor = 'start') =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="20" font-weight="500" fill="${INK}">${name}</text>` +
    notes.map((n, i) => `<text x="${x}" y="${y + 25 + i * 23}" text-anchor="${anchor}" font-size="18" fill="${MUTED}">${n}</text>`).join('');
  const L = (pts) => path('M' + pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' L'), `fill="none" ${stroke(0.8, INK, 0.7)}`) + `<circle cx="${f(pts[0][0])}" cy="${f(pts[0][1])}" r="2.6" fill="${EM}"/>`;
  const y0 = WOY;
  const g = wide.gauge;
  return [
    L([[WIDE.screen + 4, y0 + 16], [WIDE.screen + 60, y0 + 130]]) +
      T(WIDE.screen + 60, y0 + 152, 'Input validation', ['Malformed input is rejected', 'at the boundary.']),
    L([[WIDE.lock + 52, y0 - RO - 40], [WIDE.lock + 52, y0 - 228]]) +
      T(WIDE.lock + 52, y0 - 256, 'Access control', ['Each request is checked against its permissions.'], 'middle'),
    L([[WIDE.j2 + 28 + 70, y0 + 40], [WIDE.j2 + 28 + 70, y0 + 130]]) +
      T(WIDE.j2 + 28 + 70, y0 + 152, 'Payment protection', ['Idempotency keys help prevent', 'a retry from charging twice.']),
    L([[WIDE.gauge - g.R, y0 + g.cy], [WIDE.gauge - g.R - 70, y0 + g.cy]]) +
      T(WIDE.gauge - g.R - 80, y0 + g.cy - 4, 'System monitoring', ['Errors and slow responses', 'are flagged early.'], 'end'),
    `<text x="${WIDE.start}" y="${y0 - 14}" font-size="16" fill="${MUTED}">Request</text>`,
    `<text x="${WIDE.end}" y="${y0 - 14}" text-anchor="end" font-size="16" fill="${MUTED}">Response</text>`,
  ].join('');
})();

// ---- Tall drawing (phones): transposed, with shorter runs of pipe and names only ----
const TALL = { start: 0, inlet: 52, screen: 128, j1: 196, lock: 290, j2: 438, j3: 680, gauge: 770, outlet: 846, end: 920 };
const tall = assembly(TALL);
const TOX = 290; // centreline x in the tall viewBox
const tallLabels = (() => {
  // Names only, set on two lines so they stay large on a phone.
  const T = (x, y, lines, anchor = 'start') =>
    lines.map((l, i) => `<text x="${x}" y="${y + i * 24}" text-anchor="${anchor}" font-size="21" font-weight="500" fill="${INK}">${l}</text>`).join('');
  const M = (x, y, text, anchor) => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="19" fill="${MUTED}">${text}</text>`;
  const L = (pts) => path('M' + pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' L'), `fill="none" ${stroke(1, INK, 0.7)}`) + `<circle cx="${f(pts[0][0])}" cy="${f(pts[0][1])}" r="3" fill="${EM}"/>`;
  const g = tall.gauge;
  const x = TOX;
  return [
    L([[x + 16, TALL.screen + 4], [x + 112, TALL.screen + 4]]) + T(x + 120, TALL.screen + 0, ['Input', 'validation']),
    L([[x + 8, TALL.lock + 52], [x + 112, TALL.lock + 52]]) + T(x + 120, TALL.lock + 48, ['Access', 'control']),
    L([[x + 60, TALL.j2 + 28 + 120], [x + 112, TALL.j2 + 28 + 120]]) + T(x + 120, TALL.j2 + 28 + 116, ['Payment', 'protection']),
    L([[x + g.cy, TALL.gauge + g.R], [x + g.cy, TALL.gauge + g.R + 34]]) + T(x + g.cy, TALL.gauge + g.R + 62, ['System', 'monitoring'], 'middle'),
    M(x - 16, TALL.start + 22, 'Request', 'end'),
    M(x - 16, TALL.end - 6, 'Response', 'end'),
  ].join('');
})();

const defs = `<defs>
    <pattern id="hd-hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="7" height="7" fill="#fafaf7"/><line x1="0" y1="0" x2="0" y2="7" stroke="${INK}" stroke-width="0.7" stroke-opacity="0.6"/></pattern>
    <marker id="hd-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 1.5 L9 5 L0 8.5" fill="none" stroke="${INK}" stroke-width="1.3"/></marker>
  </defs>`;

const title = 'Engineering drawing of a request passing through four software safeguards';
const desc =
  'Drawn as a sectional pipe assembly, a request enters at one end and leaves at the other as a response. ' +
  'Input validation, shown as a perforated screen, rejects malformed input at the boundary. ' +
  'Access control, shown as a pin-tumbler lock, checks each request against its permissions. ' +
  'Payment protection, shown as a one-way check valve, uses idempotency keys to help prevent a retried payment from being charged twice. ' +
  'System monitoring, shown as a pressure gauge, flags errors and slow responses early.';

// Both drawings are decorative to assistive technology: the figure carries the one accessible name and
// description, so it is announced once whichever drawing is on screen.
const wideSvg = `<svg class="drawing wide" viewBox="-6 0 1220 516" aria-hidden="true" focusable="false">
  ${defs}
  <g font-family="inherit"><g transform="translate(0 ${WOY})">${wide.svg}</g>${wideLabels}</g>
</svg>`;
// Transposed: local (x, y) -> (y, x), so the flow runs downward and the top-side parts sit to the left.
const tallSvg = `<svg class="drawing tall" viewBox="-6 -10 580 1010" aria-hidden="true" focusable="false">
  <g font-family="inherit"><g transform="matrix(0 1 1 0 ${TOX} 30)">${tall.svg}</g><g transform="translate(0 30)">${tallLabels}</g></g>
</svg>`;

const astro = `---
/**
 * The hero's engineering drawing. GENERATED by scripts/gen-hero-drawing.mjs: edit the script, not this file.
 * Wide on larger screens; a transposed, shorter version on phones. Both SVGs are hidden from assistive
 * technology; the figure itself is the image, with one name and one description that never change. The
 * description is a hidden element, so it is read only as the description and never as separate text.
 */
---

<figure class="hero-drawing" role="img" aria-label="${title}" aria-describedby="hd-desc">
  ${wideSvg}
  ${tallSvg}
  <p id="hd-desc" hidden>${desc}</p>
</figure>

<style>
  .hero-drawing {
    margin: 0;
  }
  .drawing {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }
  .tall {
    display: none;
    max-width: 380px;
    margin-inline: auto;
  }
  @media (max-width: 599px) {
    .wide {
      display: none;
    }
    .tall {
      display: block;
    }
  }
</style>
`;

await writeFile(new URL('../src/components/home/HeroArt.astro', import.meta.url), astro);
console.log('HeroArt.astro written', (wideSvg.length + tallSvg.length) / 1000, 'kB');
