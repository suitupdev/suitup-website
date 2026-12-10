/**
 * SVG sprite of technology logos, built at compile time from src/data/tech.ts.
 * Kept out of the HTML so the homepage stays small; referenced with <use href="/brand/tech.svg#id">.
 */
import type { APIRoute } from 'astro';
import { tech, techId } from '../../data/tech';

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

export const GET: APIRoute = () => {
  const symbols = tech
    .map((t) => {
      const paths = t.paths.map((d) => `<path d="${escape(d)}" fill-rule="evenodd"/>`).join('');
      const g = t.transform ? `<g transform="${escape(t.transform)}">${paths}</g>` : paths;
      return `<symbol id="${techId(t.name)}" viewBox="${t.viewBox}">${g}</symbol>`;
    })
    .join('');
  const body = `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>`;
  return new Response(body, { headers: { 'Content-Type': 'image/svg+xml' } });
};
