import { designIndex } from '../lib/designs.js';

/** Индекс для /designs/: грузится только на странице подборщика и в инструментах. */
export function GET() {
  const items = designIndex().map((d) => ({
    i: d.id, t: d.title, s: d.spec, src: d.src, p: d.page, pn: d.pageName,
    // Подпись мастера: имя, хэндл, ссылка под хэндлом, страница мастера (если открыта).
    ...(d.credit && { a: {
      n: d.credit.name, h: d.credit.handle, s: d.credit.artist, pr: d.credit.profile,
      ...(d.credit.city && { c: d.credit.city }),
    } }),
    f: Object.fromEntries(Object.entries(d.f).filter(([, v]) => v.length)),
  }));
  return new Response(JSON.stringify(items), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
