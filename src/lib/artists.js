import fs from 'node:fs';
import path from 'node:path';
import { ARTISTS, PROFILE_MIN_PHOTOS, CATALOG_MIN_ARTISTS } from '../data/artists.js';
import { ARTISTS_DEMO } from '../data/artists-demo.js';
import { COMBOS } from '../data/combos.js';

/**
 * Мастера: проверка данных на этапе сборки и всё, что из них строится.
 *
 * Проверка жёсткая: ошибка в данных роняет сборку, а не публикует полуготового мастера.
 * Нет согласия, нет файла, неизвестная коллекция, повтор slug: деплой не пройдёт.
 */

const DEMO = process.env.ARTISTS_DEMO === '1';
if (DEMO && process.env.VERCEL_ENV === 'production') {
  throw new Error('ARTISTS_DEMO=1 в продакшн-сборке: демо-мастера не должны попасть на живой сайт. Уберите переменную из Production.');
}

const IMAGES = path.resolve('public/images');
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const comboSlugs = new Set(COMBOS.map((c) => c.slug));

function validate(list) {
  const seen = new Set();
  const seenFiles = new Set();
  for (const a of list) {
    const where = `artists.js → ${a.slug ?? a.name ?? '(без slug)'}`;
    const fail = (msg) => { throw new Error(`${where}: ${msg}`); };
    if (!a.slug || !SLUG.test(a.slug)) fail('slug в формате jane-doe обязателен');
    if (seen.has(a.slug)) fail('slug повторяется');
    seen.add(a.slug);
    if (!a.name) fail('нет name');
    if (!a.handle || a.handle.startsWith('@')) fail('handle обязателен и пишется без @');
    if (!a.instagram && !a.booking) fail('нужна хотя бы одна ссылка: instagram или booking');
    if (!a.consent?.date || !DATE.test(a.consent.date) || !a.consent.channel || !a.consent.scope) {
      fail('нет записи о согласии: consent { date: YYYY-MM-DD, channel, scope }');
    }
    if (!Array.isArray(a.photos) || a.photos.length === 0) fail('нет ни одного фото');
    if (a.avatarSrc && !a.demo) fail('avatarSrc допустимо только у демо-записей, у реального мастера нужен avatar (имя файла)');
    if (a.avatar && !fs.existsSync(path.join(IMAGES, 'artists', a.slug, a.avatar))) fail(`аватар не найден (/images/artists/${a.slug}/${a.avatar})`);
    for (const p of a.photos) {
      const pw = `фото ${p.file ?? p.src ?? '?'}`;
      if (!p.page || !comboSlugs.has(p.page)) fail(`${pw}: page «${p.page}» не найдена среди коллекций`);
      if (!p.title || !p.spec) fail(`${pw}: нужны title и spec`);
      const src = p.src && a.demo ? p.src : `/images/artists/${a.slug}/${p.file}`;
      if (!a.demo && p.src) fail(`${pw}: поле src допустимо только у демо-записей, у реального мастера нужен file`);
      if (!fs.existsSync(path.join(IMAGES, src.replace(/^\/images\//, '')))) fail(`${pw}: файл не найден (${src})`);
      if (seenFiles.has(src) && !a.demo) fail(`${pw}: одно фото подключено дважды`);
      seenFiles.add(src);
    }
  }
  return list;
}

const ALL = validate([...ARTISTS, ...(DEMO ? ARTISTS_DEMO : [])]);

/** Мастера, которые сейчас на сайте. hidden: true снимает мастера отовсюду одной правкой. */
export const liveArtists = () => ALL.filter((a) => !a.hidden);

export const artistBySlug = (slug) => liveArtists().find((a) => a.slug === slug) ?? null;

/** Страница мастера открыта для индекса: хватает работ, чтобы это было портфолио, а не визитка. */
export const isProfilePublic = (a) => !a.demo && a.photos.length >= PROFILE_MIN_PHOTOS;

/** Мастера с открытыми страницами. В демо-режиме считаются и демо, иначе вёрстку каталога не проверить. */
const showcaseArtists = () => liveArtists().filter((a) => a.photos.length >= PROFILE_MIN_PHOTOS);

/** Каталог и блок «Featured artists» видны только с порога: полупустая витрина работает против аутрича. */
export const catalogOpen = () => showcaseArtists().length >= CATALOG_MIN_ARTISTS;

export const catalogArtists = () => showcaseArtists();

export const profileHref = (a) => `/artists/${a.slug}/`;

/** Куда ведёт @handle под фото: Instagram, если есть, иначе запись. Так обещано на /for-nail-artists/. */
export const handleUrl = (a) => a.instagram ?? a.booking;

/** Аватар мастера, если он дал фото. Необязательно. */
export const avatarOf = (a) => (a.demo && a.avatarSrc) || (a.avatar ? `/images/artists/${a.slug}/${a.avatar}` : null);

/**
 * Подпись под фото: имя, город, ссылка на страницу мастера (только если она открыта),
 * @handle на Instagram или запись (так обещано на /for-nail-artists/), отдельно Book,
 * если мастер дал ссылку на запись.
 */
export function creditOf(a) {
  return {
    artist: a.slug,
    name: a.name,
    handle: a.handle,
    city: a.city ?? '',
    url: handleUrl(a),
    urlKind: a.instagram ? 'instagram' : 'booking',
    booking: a.instagram && a.booking ? a.booking : null,
    profile: isProfilePublic(a) || a.demo ? profileHref(a) : null,
  };
}

const photoSrc = (a, p) => (a.demo && p.src ? p.src : `/images/artists/${a.slug}/${p.file}`);
const photoKey = (p) => (p.file ?? p.src).replace(/^.*\//, '').replace(/\.[a-z0-9]+$/i, '');

/** Карточка галереи из фото мастера. id стабилен: не зависит от позиции в галерее, сохранённое не сдвигается. */
export function photoItem(a, p) {
  return {
    id: `art-${a.slug}-${p.page}-${photoKey(p)}`,
    title: p.title,
    spec: p.spec,
    src: photoSrc(a, p),
    alt: `${p.title}: ${p.spec}. Nail art by ${a.name} (@${a.handle})`,
    page: p.page,
    credit: creditOf(a),
  };
}

/** Работы мастеров для страницы коллекции, в порядке записи в artists.js. */
export const artistItemsForCombo = (comboSlug) =>
  liveArtists().flatMap((a) => a.photos.filter((p) => p.page === comboSlug).map((p) => photoItem(a, p)));

/* ── География и специализации: фильтры каталога ─────────────────────────── */

const REGION = new Intl.DisplayNames(['en'], { type: 'region' });
export const slugify = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Код страны (US) → «United States». Неизвестный код выводится как есть. */
export const countryName = (code) => {
  if (!code) return '';
  try { return REGION.of(String(code).toUpperCase()) ?? code; } catch { return code; }
};

/** «Austin, United States»: для текста страницы. */
export const placeOf = (a) => [a.city, countryName(a.country)].filter(Boolean).join(', ');

/** Значения фильтров у мастера: страна по коду, город и специализации по slug. */
export const facetsOf = (a) => ({
  country: a.country ? String(a.country).toUpperCase() : '',
  city: a.city ? slugify(a.city) : '',
  specialties: (a.specialties ?? []).map(slugify),
});

/** Ссылка на каталог с выбранным фильтром. */
export function catalogHref(f = {}) {
  const q = ['country', 'city', 'specialty'].filter((k) => f[k]).map((k) => `${k}=${encodeURIComponent(f[k])}`).join('&');
  return `/artists/${q ? `?${q}` : ''}`;
}

/** Варианты фильтров по набору мастеров, с числом мастеров у каждого значения. */
export function catalogFacets(list) {
  const countries = new Map();
  const cities = new Map();
  const specialties = new Map();
  for (const a of list) {
    const f = facetsOf(a);
    if (f.country) {
      const c = countries.get(f.country) ?? { code: f.country, name: countryName(f.country), count: 0 };
      c.count++; countries.set(f.country, c);
    }
    if (f.city) {
      const key = `${f.country}|${f.city}`;
      const c = cities.get(key) ?? { slug: f.city, name: a.city, country: f.country, count: 0 };
      c.count++; cities.set(key, c);
    }
    (a.specialties ?? []).forEach((label, i) => {
      const slug = f.specialties[i];
      const s = specialties.get(slug) ?? { slug, label, count: 0 };
      s.count++; specialties.set(slug, s);
    });
  }
  const byName = (x, y) => (x.name ?? x.label).localeCompare(y.name ?? y.label, 'en');
  return {
    countries: [...countries.values()].sort(byName),
    cities: [...cities.values()].sort(byName),
    specialties: [...specialties.values()].sort((x, y) => y.count - x.count || byName(x, y)),
  };
}

/** Коллекции, где есть работы мастера: «Featured on» на его странице. */
export function pagesOf(a) {
  const order = [...new Set(a.photos.map((p) => p.page))];
  return order.map((slug) => COMBOS.find((c) => c.slug === slug)).filter(Boolean);
}

export { PROFILE_MIN_PHOTOS, CATALOG_MIN_ARTISTS, DEMO as ARTISTS_DEMO_MODE };
