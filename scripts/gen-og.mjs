// Renders scripts/og.html to public/og.png (1200x630) with headless Chrome.
// Run with `npm run og` after changing the template. Set CHROME_PATH if Chrome is elsewhere.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const chrome = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
// The template gets the current hero artwork inserted, so the preview always matches the homepage.
const art = readFileSync(new URL('../src/components/home/HeroArt.astro', import.meta.url), 'utf8').match(/<svg[\s\S]*?<\/svg>/)[0];
const html = readFileSync(new URL('./og.html', import.meta.url), 'utf8').replace('<!--ART-->', art);
const template = new URL('./og.render.html', import.meta.url);
writeFileSync(template, html);
const out = fileURLToPath(new URL('../public/og.png', import.meta.url));
const dir = mkdtempSync(join(tmpdir(), 'suitup-og-'));
const raw = join(dir, 'og.png');

try {
  execFileSync(chrome, [
    '--headless=new',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1200,630',
    '--virtual-time-budget=2000',
    '--allow-file-access-from-files',
    `--screenshot=${raw}`,
    template.href,
  ], { stdio: 'ignore' });

  const info = await sharp(raw)
    .extract({ left: 0, top: 0, width: 1200, height: 630 })
    .png({ compressionLevel: 9 })
    .toFile(out);
  console.log(`public/og.png written (${info.width}x${info.height}, ${Math.round(info.size / 1024)} KB)`);
} finally {
  rmSync(dir, { recursive: true, force: true });
  rmSync(template, { force: true });
}
