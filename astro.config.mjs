import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { AXES } from './src/data/taxonomy.js';
import { COMBOS } from './src/data/combos.js';

const emptyHubPaths = new Set(
  AXES.flatMap((axis) =>
    axis.values
      .filter((value) => !COMBOS.some((combo) => combo.tags[axis.id] === value.slug))
      .map((value) => `/${axis.slug}/${value.slug}/`),
  ),
);

export default defineConfig({
  site: 'https://naildesignsco.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Utility routes and hubs without a dedicated collection stay out of the index.
      filter: (page) => {
        const path = new URL(page).pathname;
        return !/\/(saved|search)\/$/.test(path) && !emptyHubPaths.has(path);
      },
    }),
  ],
  build: { format: 'directory', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
