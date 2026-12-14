import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync } from 'node:fs';
import { AXES } from './src/data/taxonomy.js';
import { COMBOS } from './src/data/combos.js';
import { liveArtists, isProfilePublic, catalogOpen, artistItemsForCombo, ARTISTS_DEMO_MODE } from './src/lib/artists.js';

const emptyHubPaths = new Set(
  AXES.flatMap((axis) =>
    axis.values
      .filter((value) => !COMBOS.some((combo) => combo.tags[axis.id] === value.slug))
      .map((value) => `/${axis.slug}/${value.slug}/`),
  ),
);

// A collection becomes indexable automatically when its cover is present.
// This keeps placeholder-only pages out of XML until the visual search intent
// is genuinely satisfied, while still allowing editors to preview every URL.
const unreadyCollectionPaths = new Set(
  COMBOS
    .filter((combo) => !existsSync(new URL(`./public/images/ideas/${combo.slug}/01.webp`, import.meta.url))
      && artistItemsForCombo(combo.slug).length === 0)
    .map((combo) => `/ideas/${combo.slug}/`),
);

// Мастера: страница в sitemap, только когда работ хватает на портфолио;
// каталог: только когда открыт. Демо-режим не попадает в sitemap никогда.
const hiddenArtistPaths = new Set([
  ...liveArtists().filter((a) => ARTISTS_DEMO_MODE || !isProfilePublic(a)).map((a) => `/artists/${a.slug}/`),
  ...(catalogOpen() && !ARTISTS_DEMO_MODE ? [] : ['/artists/']),
]);

export default defineConfig({
  site: 'https://naildesignsco.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Utility routes and hubs without a dedicated collection stay out of the index.
      filter: (page) => {
        const path = new URL(page).pathname;
        return !/\/(saved|search|designs)\/$/.test(path) && !emptyHubPaths.has(path) && !unreadyCollectionPaths.has(path)
          && !hiddenArtistPaths.has(path);
      },
    }),
  ],
  build: { format: 'directory', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});
