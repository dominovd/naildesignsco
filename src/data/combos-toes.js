/**
 * Кластер педикюра.
 *
 * В первой редакции RECOMMENDATIONS.md toe nails были отброшены как «соседняя
 * ниша». Это была ошибка масштаба: 12 100/KD 29 на одном запросе - больше, чем
 * у любой страницы волны 2, а суммарно кластер даёт около 20 000 в месяц.
 * Правило «не расширяться вширь» писалось про макияж, причёски и тату - это
 * другие интенты и другой тип страницы. Педикюр - тот же интент («покажи, как
 * это выглядит») и тот же шаблон страницы.
 *
 * Что действительно отличается - производство изображений. Стопы сложнее
 * генерировать анатомически достоверно, чем кисти, и цена ошибки в бьюти-нише
 * выше. Поэтому:
 *  · у кластера свой визуальный стандарт (см. public/images/README.md);
 *  · cluster: 'toes' не даёт перемешиваться с карточками рук в перелинковке
 *    и фильтрах - снимок стопы среди кистей ломает и ожидание, и стандарт.
 *
 * Схлопнутые дубли: «foot nail design» (1 300), «nail design for toenails»
 * (1 300), «toenail nail designs» (880), «pedicure nail designs» (880) и
 * «simple nail designs toes» (1 000) - это переформулировки, а не отдельные
 * страницы. Они живут в relatedSearches соответствующих страниц.
 */

export const COMBOS_TOES = [
  {
    slug: 'toe-nail-designs',
    cluster: 'toes',
    specBase: 'toenails, single solid shade',
    h1: 'Toe Nail Designs',
    keyword: 'toe nail designs',
    volume: 12100,
    kd: 29,
    wave: 1,
    tags: { season: 'summer' },
    answer:
      'Toes take a different approach from hands: the nail plate is wider and shorter, so blocks of colour read better than detail. A pedicure also outlasts a manicure - six weeks is normal, because toenails grow at about half the rate.',
    meta: { bestFor: 'Any toenail', lasts: '4–6 weeks', difficulty: 'Easy' },
    glance: { wear: '4–6 weeks', bestShape: 'Squared-off, short', salonTime: '45–60 minutes', price: '$35 – $70' },
    variants: [
      { title: 'Classic Red Toe Nails', spec: 'toenails, classic red, glossy finish' },
      { title: 'White Toe Nail Design', spec: 'toenails, opaque white, glossy finish' },
      { title: 'Nude Toe Nails', spec: 'toenails, warm nude matched to skin, glossy finish' },
      { title: 'French Tip Toe Nails', spec: 'toenails, thin white french tip on sheer base' },
      { title: 'Coral Toe Nail Design', spec: 'toenails, coral, glossy finish' },
      { title: 'Black Toe Nails', spec: 'toenails, glossy black' },
      { title: 'Glitter Accent Toe Nails', spec: 'toenails, nude base with glitter on the big toe' },
      { title: 'Pastel Toe Nail Design', spec: 'toenails, soft pastel, one shade across all ten' },
      { title: 'Chrome Toe Nails', spec: 'toenails, pearl chrome over nude base' },
      { title: 'Floral Toe Nail Design', spec: 'toenails, small floral accent on the big toe, milky base' },
      { title: 'Navy Toe Nails', spec: 'toenails, navy blue, glossy finish' },
      { title: 'Matte Nude Toe Nails', spec: 'toenails, nude with matte top coat' },
    ],
    steps: [
      { title: 'Soak and clip', text: 'Soften first, then clip straight across - curving the corners is what causes ingrown toenails.' },
      { title: 'File and buff', text: 'File flat, buff the surface lightly, and push back cuticles. Do not cut them.' },
      { title: 'Separate the toes', text: 'Use a toe separator or rolled tissue. Smudged polish is almost always a toes-touching problem.' },
      { title: 'Colour', text: 'Two thin coats. Toenails are wider than fingernails, so one thick coat pools at the edges and stays tacky.' },
      { title: 'Seal and oil', text: 'Top coat over the free edge, then cuticle oil. Wait longer than you think before putting on socks.' },
    ],
    supplies: [
      { name: 'Toe Separators', kind: 'tool' },
      { name: 'Straight-Edge Clippers', kind: 'tool' },
      { name: 'Colour Polish', kind: 'polish' },
      { name: 'Glossy Top Coat', kind: 'polish' },
    ],
    faq: [
      {
        q: 'How long does a pedicure last?',
        a: 'Four to six weeks with gel, two to three with regular polish. Toenails grow roughly half as fast as fingernails, so the regrowth line takes much longer to show.',
      },
      {
        q: 'Should toe nails match your fingernails?',
        a: 'They do not have to. Matching reads deliberate; a shade or two apart in the same family reads considered. Only clashing undertones - a cool pink on hands with a warm coral on toes - looks accidental.',
      },
      {
        q: 'What toe nail shape is best?',
        a: 'Straight across with barely rounded corners. Toenails are the one place where following the natural curve causes problems rather than solving them.',
      },
      {
        q: 'Can I do gel on my toes at home?',
        a: 'Yes, and it holds better than on hands because toes take fewer knocks. The hard part is curing - a lamp designed for hands often will not sit flat over five toes.',
      },
      {
        q: 'Why does toe polish take so long to dry?',
        a: 'Thicker coats, less air movement between the toes, and socks going on too early. Separators and thin coats fix all three.',
      },
    ],
    relatedSearches: [
      'foot nail design',
      'nail design for toenails',
      'toenail nail designs',
      'pedicure nail designs',
      'simple pedicure ideas',
    ],
  },
  {
    slug: 'summer-toe-nail-designs',
    cluster: 'toes',
    specBase: 'toenails, bright summer shade',
    h1: 'Summer Toe Nail Designs',
    keyword: 'summer toe nail designs',
    volume: 3600,
    kd: 26,
    wave: 1,
    tags: { season: 'summer' },
    answer:
      'The one time of year toes are on display daily, and searches triple between May and July. Coral, white and bright pink read strongest against a tan; anything sheer disappears at sandal distance.',
    meta: { bestFor: 'Any toenail', lasts: '4–6 weeks', difficulty: 'Easy' },
    glance: { wear: '4–6 weeks', bestShape: 'Squared-off, short', salonTime: '45–60 minutes', price: '$35 – $70' },
  },
  {
    slug: 'simple-toe-nail-designs',
    cluster: 'toes',
    specBase: 'toenails, single solid shade, glossy finish',
    h1: 'Simple Toe Nail Designs',
    keyword: 'simple toe nail designs',
    volume: 1300,
    kd: 28,
    wave: 2,
    tags: {},
    answer:
      'One shade, cleanly applied, is what most people actually want from a pedicure. Detail is wasted on toes - it is rarely seen closer than a metre away.',
    meta: { bestFor: 'Any toenail', lasts: '4–6 weeks', difficulty: 'Easy' },
    glance: { wear: '4–6 weeks', bestShape: 'Squared-off, short', salonTime: '30–45 minutes', price: '$30 – $55' },
    relatedSearches: ['simple nail designs toes', 'easy pedicure ideas', 'plain toe nail colours'],
  },
  {
    slug: 'french-toe-nail-designs',
    cluster: 'toes',
    specBase: 'toenails, thin white french tip on sheer base',
    h1: 'French Toe Nail Designs',
    keyword: 'french toe nail designs',
    volume: 1000,
    kd: 21,
    wave: 2,
    tags: { technique: 'french', color: 'white' },
    answer:
      'A French on toes needs a thinner line than on hands - the nail is wider, so the same width reads heavy. Keep it under 2 mm and skip it entirely on the little toe.',
    meta: { bestFor: 'Any toenail', lasts: '4–6 weeks', difficulty: 'Medium' },
    glance: { wear: '4–6 weeks', bestShape: 'Squared-off, short', salonTime: '45–60 minutes', price: '$40 – $70' },
  },
  {
    slug: 'flower-toe-nail-designs',
    cluster: 'toes',
    specBase: 'toenails, small floral accent on the big toe, milky base',
    h1: 'Flower Toe Nail Designs',
    keyword: 'flower nail designs on toes',
    volume: 1760,
    kd: 25,
    wave: 2,
    tags: { season: 'spring' },
    answer:
      'Flowers on toes work on the big toe and nowhere else - the other four are too small to hold a recognisable shape. One accent per foot, everything else a plain complementary shade.',
    meta: { bestFor: 'Any toenail', lasts: '4–6 weeks', difficulty: 'Medium' },
    glance: { wear: '4–6 weeks', bestShape: 'Squared-off, short', salonTime: '60 minutes', price: '$45 – $75' },
    relatedSearches: ['flower design toe nails', 'daisy toe nails', 'floral pedicure ideas'],
  },
  {
    slug: 'christmas-toe-nail-designs',
    cluster: 'toes',
    specBase: 'toenails, deep red with one glitter accent toe',
    h1: 'Christmas Toe Nail Designs',
    keyword: 'christmas toe nail designs',
    volume: 1300,
    kd: 26,
    wave: 3,
    publishBy: '2026-10-01',
    tags: { occasion: 'christmas', season: 'winter' },
    answer:
      'A small but reliable December cluster - mostly people booking a full manicure-and-pedicure appointment before the holidays. Deep red, glitter on the big toe, and nothing that needs to survive close inspection.',
    meta: { bestFor: 'Any toenail', lasts: '4–6 weeks', difficulty: 'Easy' },
    glance: { wear: '4–6 weeks', bestShape: 'Squared-off, short', salonTime: '45–60 minutes', price: '$40 – $70' },
  },
];
