import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site, legal } from './src/config';

const excluded = new Set<string>(['/404/', ...(legal.draft ? legal.draftPaths : [])]);

export default defineConfig({
  site: site.url,
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  integrations: [
    sitemap({
      filter: (page) => !excluded.has(new URL(page).pathname),
    }),
  ],
});
