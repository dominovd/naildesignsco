/**
 * ДЕМО-мастера для проверки вёрстки. Это не реальные люди.
 *
 * Подключаются только при ARTISTS_DEMO=1 (локально или в Preview-окружении Vercel).
 * Продакшн-сборка с этим флагом падает намеренно, см. src/lib/artists.js.
 *
 * Фото берутся из уже опубликованных кадров (поле src, доступное только демо).
 * Ссылки ведут только на собственные ресурсы сайта: Instagram @nail.designsco и
 * страницы самого сайта. Демо не должно уводить на чужие или случайные домены.
 */
const demoPhoto = (page, n, title, spec) => ({ src: `/images/ideas/${page}/${String(n).padStart(2, '0')}.webp`, page, title, spec });

const CITIES = [
  ['Austin', 'US'], ['Brooklyn', 'US'], ['Brooklyn', 'US'], ['Toronto', 'CA'], ['London', 'GB'], ['Chicago', 'US'],
];

// Разные специализации, чтобы фильтр в демо реально сужал список.
const SPECIALTIES = [
  ['Short gel', 'Micro French'],
  ['Chrome', 'Glazed nails', 'Cat eye'],
  ['Pastel', 'Hand-painted art', 'Short gel'],
  ['Almond', 'Dark colours'],
  ['Seasonal art', 'Chrome', 'Glitter'],
  ['Hand-painted art', 'Cherry art'],
];

const OWN_INSTAGRAM = 'https://www.instagram.com/nail.designsco/';

const SETS = [
  [['short-french-tip-nails', 3], ['short-square-nails', 5], ['white-french-tip-nails', 2], ['short-gel-nails', 4], ['simple-nail-designs', 6]],
  [['chrome-nails', 2], ['glazed-nude-nails', 4], ['cat-eye-nails', 3], ['ombre-nails', 5]],
  [['summer-pink-nails', 2], ['hot-pink-nail-designs', 3], ['summer-french-tip-nails', 4], ['pastel-nail-designs', 6]],
  [['black-almond-nails', 3], ['burgundy-nail-designs', 2], ['red-coffin-nails', 4], ['classy-nail-designs', 5]],
  [['christmas-nails', 2], ['snowflake-nail-designs', 3], ['gold-nail-designs', 4], ['black-and-gold-nail-designs', 5]],
  [['abstract-nail-designs', 2], ['cherry-nail-designs', 3]],
];

export const ARTISTS_DEMO = SETS.map((set, i) => ({
  demo: true,
  slug: `demo-artist-${i + 1}`,
  name: `Demo Artist ${i + 1}`,
  handle: `demo.artist.${i + 1}`,
  instagram: OWN_INSTAGRAM,
  booking: i === 1 || i === 3 ? undefined : '/contact/',
  city: CITIES[i][0],
  country: CITIES[i][1],
  specialties: SPECIALTIES[i],
  note: i % 2 === 0 ? 'Demo note: a short line in the artist\'s own words about how they work.' : undefined,
  // Аватар у половины демо-мастеров, чтобы были видны оба варианта.
  avatarSrc: i % 2 === 0 ? `/images/ideas/${set[0][0]}/01.webp` : undefined,
  consent: { date: '2026-12-15', channel: 'demo', scope: 'demo data, not a real person' },
  photos: set.map(([page, n]) => demoPhoto(page, n, `Demo Photo ${n} for ${page.replace(/-/g, ' ')}`, `demo spec, ${page.replace(/-nail(s|-designs)?$/, '').replace(/-/g, ' ')}`)),
}));
