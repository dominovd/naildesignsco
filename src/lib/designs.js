/**
 * Индекс отдельных дизайнов (картинок галерей) для подборщика /designs/.
 *
 * Страница-комбинация покрывает один запрос, а человеку нужно сузить выбор дальше:
 * «короткий френч, но розовый». Такие пересечения не тянут на отдельную страницу,
 * поэтому их собирает подборщик из спецификаций уже опубликованных картинок.
 * Фасеты берутся из spec картинки; сезон и повод: из тегов страницы.
 */
import { COMBOS } from '../data/combos.js';
import { buildGallery, shortName } from './combos.js';

export const FINDER_AXES = ['length', 'shape', 'color', 'technique', 'season', 'occasion'];

const WORDS = {
  length: { short: ['short'], medium: ['medium'], long: ['long', 'extra long'] },
  shape: {
    almond: ['almond'], coffin: ['coffin', 'ballerina'], square: ['square', 'squoval'],
    stiletto: ['stiletto'], oval: ['oval'],
  },
  color: {
    pink: ['pink', 'fuchsia', 'blush', 'rose', 'magenta'],
    black: ['black'],
    white: ['white'],
    red: ['red', 'cherry', 'burgundy', 'crimson', 'ruby', 'wine'],
    blue: ['blue', 'navy', 'cobalt', 'aqua', 'turquoise'],
    purple: ['purple', 'lilac', 'lavender', 'plum', 'violet', 'amethyst'],
    green: ['green', 'sage', 'emerald', 'olive', 'mint', 'pine'],
    nude: ['nude', 'beige', 'taupe', 'neutral'],
  },
  technique: {
    french: ['french'], chrome: ['chrome', 'glazed', 'glaze', 'mirror'], 'cat-eye': ['cat eye', 'cat-eye', 'magnetic'],
    ombre: ['ombre', 'fade', 'gradient'], glitter: ['glitter', 'sparkle'], matte: ['matte'], gel: ['gel'], acrylic: ['acrylic'],
  },
};

const has = (text, word) => new RegExp(`(^|[^a-z])${word.replace('-', '[- ]')}([^a-z]|$)`).test(text);

function facetsOf(item, combo) {
  const text = `${item.spec} ${item.title}`.toLowerCase();
  const f = {};
  for (const [axis, values] of Object.entries(WORDS)) {
    f[axis] = Object.entries(values).filter(([, words]) => words.some((w) => has(text, w))).map(([slug]) => slug);
  }
  // Длину и технику страницы картинка наследует, если в spec о них ничего нет.
  for (const axis of ['length', 'technique']) {
    if (!f[axis].length && combo.tags[axis]) f[axis] = [combo.tags[axis]];
  }
  f.season = combo.tags.season ? [combo.tags.season] : [];
  f.occasion = combo.tags.occasion ? [combo.tags.occasion] : [];
  return f;
}

let cache;
/** Все опубликованные дизайны рук с фасетами. */
export function designIndex() {
  if (cache) return cache;
  // Из сырых записей, а не allCombos(): enrich() сам строит фильтры через этот индекс.
  cache = COMBOS
    .filter((c) => (c.cluster ?? 'hands') === 'hands')
    .flatMap((c) => buildGallery(c).filter((g) => g.src).map((g) => ({
      id: g.id, title: g.title, spec: g.spec, src: g.src, page: `/ideas/${c.slug}/`, pageName: `${shortName(c.h1)} Nails`,
      credit: g.credit ?? null,
      f: facetsOf(g, c),
    })));
  return cache;
}

/** filters: { axis: slug } */
export const matches = (item, filters) =>
  Object.entries(filters).every(([axis, v]) => !v || item.f[axis]?.includes(v));

export const countMatches = (filters) => designIndex().filter((d) => matches(d, filters)).length;

export function finderHref(filters) {
  const q = FINDER_AXES.filter((a) => filters[a]).map((a) => `${a}=${encodeURIComponent(filters[a])}`).join('&');
  return `/designs/${q ? `?${q}` : ''}`;
}
