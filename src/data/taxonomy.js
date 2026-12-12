/**
 * Оси каталога. Объёмы: из naildesigns_broadmatch_us_2026-08-01 (см. RECOMMENDATIONS.md §2).
 * Порядок значений внутри оси = порядок по объёму. Он же управляет приоритетом в сетках.
 *
 * ВАЖНО: `long` и `medium` намеренно не являются значениями оси length.
 * 19K против 212K у short. Они существуют только как фильтр внутри страниц.
 */

export const AXES = [
  {
    id: 'length',
    label: 'Length',
    slug: 'length',
    navLabel: 'Short',
    // у length единственное значение-хаб, поэтому в навигации он ведёт сразу на /length/short/
    navHref: '/length/short/',
    intro: 'Short nails dominate this niche: almost every look below has a short version.',
    values: [
      { slug: 'short', label: 'Short', volume: 212610, blurb: 'Practical, low-maintenance, and the length most people actually wear.' },
    ],
  },
  {
    id: 'shape',
    label: 'Shape',
    slug: 'shape',
    navLabel: 'Shapes',
    intro: 'Shape changes how long your fingers look more than colour ever will.',
    values: [
      { slug: 'almond', label: 'Almond', volume: 73430, blurb: 'Tapered with a soft rounded tip. Lengthens the finger, forgiving on short nail beds.' },
      { slug: 'coffin', label: 'Coffin', volume: 51710, blurb: 'Tapered sides with a flat tip. Needs some length: best on extensions.' },
      { slug: 'square', label: 'Square', volume: 26920, blurb: 'Straight edges, flat tip. The strongest shape on short natural nails.' },
      { slug: 'stiletto', label: 'Stiletto', volume: 25730, blurb: 'Sharp point. Highest drama, lowest durability.' },
      { slug: 'oval', label: 'Oval', volume: 9800, blurb: 'Rounded and symmetrical. The safest shape for wide nail beds.' },
    ],
  },
  {
    id: 'color',
    label: 'Colour',
    slug: 'color',
    navLabel: 'Colors',
    intro: 'Start from a shade you already own: every colour below links to the looks built on it.',
    values: [
      { slug: 'pink', label: 'Pink', volume: 150110, blurb: 'From milky nude-pink to hot fuchsia. The most searched nail colour in the US, just ahead of black.' },
      { slug: 'black', label: 'Black', volume: 139160, blurb: 'Glossy, matte or sheer. Reads sharp on short square and almond alike.' },
      { slug: 'white', label: 'White', volume: 100220, blurb: 'The base of every French tip, and a look on its own in milky and micro finishes.' },
      { slug: 'red', label: 'Red', volume: 94460, blurb: 'Classic red, cherry, burgundy. The one colour that suits every shape.' },
      { slug: 'blue', label: 'Blue', volume: 93780, blurb: 'Navy, sky, and the cat-eye blues that shift in the light.' },
      { slug: 'purple', label: 'Purple', volume: 63800, blurb: 'Lilac through deep plum: the underrated seasonal neutral.' },
      { slug: 'green', label: 'Green', volume: 34500, blurb: 'Sage, olive, emerald. Reads expensive on almond shapes.' },
      { slug: 'nude', label: 'Nude', volume: 31200, blurb: 'Matched to your skin tone, not to a single beige. Longest-wearing as it grows out.' },
    ],
  },
  {
    id: 'season',
    label: 'Season',
    slug: 'season',
    navLabel: 'Seasons',
    intro: 'What people are actually asking for right now.',
    values: [
      { slug: 'summer', label: 'Summer', volume: 143730, blurb: 'Bright corals, whites and pastels: the highest-volume season of the year.' },
      { slug: 'fall', label: 'Fall', volume: 114210, blurb: 'Burgundy, brown, olive and tortoiseshell.' },
      { slug: 'spring', label: 'Spring', volume: 65780, blurb: 'Pastels, florals and sheer washes.' },
      { slug: 'winter', label: 'Winter', volume: 30850, blurb: 'Deep reds, chrome, and everything that catches low light.' },
    ],
  },
  {
    id: 'technique',
    label: 'Technique',
    slug: 'technique',
    navLabel: 'Techniques',
    intro: 'The finish does most of the work. Pick the technique, then the colour.',
    values: [
      { slug: 'french', label: 'French Tip', volume: 175960, blurb: 'Classic, micro, coloured and reversed. The single biggest technique in the niche.' },
      { slug: 'acrylic', label: 'Acrylic', volume: 107350, blurb: 'Extensions and overlays: salon territory, three to four weeks of wear.' },
      { slug: 'gel', label: 'Gel', volume: 75800, blurb: 'Cured colour with a hard shine. The default for anything that has to last.' },
      { slug: 'cat-eye', label: 'Cat Eye', volume: 31800, blurb: 'Magnetic gel that pulls a moving band of light across the nail.' },
      { slug: 'chrome', label: 'Chrome', volume: 23780, blurb: 'Powder buffed over gel: glazed, mirror and pearl finishes.' },
      { slug: 'glitter', label: 'Glitter', volume: 23640, blurb: 'From fine shimmer to full chunky coverage.' },
      { slug: 'ombre', label: 'Ombre', volume: 21120, blurb: 'Two shades faded into each other, including the baby-boomer French.' },
      { slug: 'matte', label: 'Matte', volume: 18400, blurb: 'A flat topcoat over any colour: makes deep shades look softer.' },
    ],
  },
  {
    id: 'occasion',
    label: 'Occasion',
    slug: 'occasion',
    navLabel: 'Occasions',
    intro: 'Seasonal pages peak 4–6 weeks before the date: see them early.',
    values: [
      { slug: 'christmas', label: 'Christmas', volume: 96410, blurb: 'Reds, greens, snowflakes and gold chrome.', peak: 'December' },
      { slug: 'halloween', label: 'Halloween', volume: 37000, blurb: 'Black, orange, and everything you can paint on a short square.', peak: 'October' },
      { slug: 'valentines', label: "Valentine's Day", volume: 35810, blurb: 'Hearts, reds and milky pinks.', peak: 'February' },
      { slug: 'easter', label: 'Easter', volume: 21050, blurb: 'Pastels, florals and speckled finishes.', peak: 'April' },
      { slug: 'new-year', label: 'New Year', volume: 19320, blurb: 'Glitter, chrome and black.', peak: 'December' },
      { slug: 'wedding', label: 'Wedding', volume: 18700, blurb: 'Sheer, milky and micro-French: for the bride and the guests.', peak: 'May–September' },
    ],
  },
];

export const AXIS_BY_ID = Object.fromEntries(AXES.map((a) => [a.id, a]));

export function axisValue(axisId, valueSlug) {
  const axis = AXIS_BY_ID[axisId];
  if (!axis) return null;
  return axis.values.find((v) => v.slug === valueSlug) || null;
}

export function axisValueLabel(axisId, valueSlug) {
  return axisValue(axisId, valueSlug)?.label ?? valueSlug;
}

/** URL хаба для значения оси. */
export function hubHref(axisId, valueSlug) {
  return `/${AXIS_BY_ID[axisId].slug}/${valueSlug}/`;
}

/** Пункты главного меню. */
export const NAV = AXES.map((a) => ({
  label: a.navLabel,
  href: a.navHref ?? `/${a.slug}/`,
}));
