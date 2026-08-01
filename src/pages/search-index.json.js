import { allCombos } from '../lib/combos.js';
import { AXES, hubHref } from '../data/taxonomy.js';

/**
 * Индекс для внутреннего поиска. Отдаётся статикой и грузится на /search/ по требованию,
 * поэтому не влияет на вес остальных страниц.
 */
export function GET() {
  const combos = allCombos().map((c) => ({
    t: c.h1,
    u: c.href,
    k: c.keyword,
    v: c.volume,
    tags: Object.values(c.tags),
    type: 'idea',
  }));

  const hubs = AXES.flatMap((a) =>
    a.values.map((v) => ({
      t: a.id === 'length' ? `${v.label} Nails` : `${v.label} Nail Designs`,
      u: hubHref(a.id, v.slug),
      k: `${v.label} nails`.toLowerCase(),
      v: v.volume,
      tags: [a.id, v.slug],
      type: a.label,
    })),
  );

  const tools = [
    { t: 'Nail Shape Quiz', u: '/tools/nail-shape-quiz/', k: 'nail shape quiz', v: 0, tags: ['tool'], type: 'tool' },
    { t: 'Colour Matcher', u: '/tools/color-matcher/', k: 'nail colour matcher skin tone', v: 0, tags: ['tool'], type: 'tool' },
  ];

  return new Response(JSON.stringify([...combos, ...hubs, ...tools]), {
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });
}
