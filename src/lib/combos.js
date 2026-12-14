import { COMBOS } from '../data/combos.js';
import { CONTENT_OVERRIDES } from '../data/content-overrides.js';
import { AXES, AXIS_BY_ID, axisValue, hubHref } from '../data/taxonomy.js';
import { scanImageDir, toneForSlot } from './images.js';
import { FINDER_AXES, countMatches, finderHref } from './designs.js';
import { artistItemsForCombo } from './artists.js';

/** Порядок осей в хлебных крошках: от самого широкого к самому узкому. */
const CRUMB_ORDER = ['length', 'occasion', 'season', 'technique', 'color', 'shape'];

/** Матрица вариантов галереи, когда у комбинации не заданы свои. */
const VARIANT_MATRIX = [
  ['Classic', 'classic finish'],
  ['Glossy', 'glossy top coat'],
  ['Matte', 'matte top coat'],
  ['Chrome Accent', 'one chrome accent nail'],
  ['Micro French', 'micro french tip'],
  ['Glitter Accent', 'glitter accent nail'],
  ['Ombre Fade', 'soft ombre fade'],
  ['Minimal Line Art', 'thin line art accent'],
  ['Two-Tone', 'two-tone alternating nails'],
  ['Pearl Finish', 'pearl shimmer overlay'],
  ['Sheer Wash', 'sheer single-coat wash'],
  ['Bold Full Colour', 'full opaque colour'],
];

const GALLERY_SIZE = 12;

function titleCase(s) {
  return s.replace(/(^|[\s-])([a-z])/g, (_, p, c) => p + c.toUpperCase());
}

/** Человеческое название комбинации из тегов: «short square white french». */
function tagPhrase(tags) {
  // Порядок как формулирует мастер: длина → цвет → форма → техника.
  // Обратный («almond black») в салоне звучит неестественно.
  return ['length', 'color', 'shape', 'technique']
    .map((axis) => (tags[axis] ? axisValue(axis, tags[axis])?.label ?? tags[axis] : null))
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function buildVariants(combo) {
  if (combo.variants?.length) {
    const variants = combo.variants.slice(0, GALLERY_SIZE);
    if (variants.length === GALLERY_SIZE) return variants;

    // Early catalogue pages were launched with 8–9 bespoke concepts. Keep
    // those concepts, then complete the same 12-card gallery standard used by
    // newer collections. Labels already present in a title are skipped so the
    // appended cards do not repeat an existing idea in slightly different words.
    const noun = combo.h1.replace(/\s*Nail (Designs|Ideas)$/i, '');
    const usedTitles = variants.map((variant) => variant.title.toLowerCase());
    for (const [label, spec] of VARIANT_MATRIX) {
      if (variants.length >= GALLERY_SIZE) break;
      if (usedTitles.some((title) => title.includes(label.toLowerCase()))) continue;
      variants.push({
        title: `${label} ${noun} Nails`.replace(/\s+/g, ' '),
        spec: [combo.specBase ?? tagPhrase(combo.tags), spec].filter(Boolean).join(', '),
      });
    }
    return variants;
  }
  if (combo.variantNames?.length) {
    return combo.variantNames.slice(0, GALLERY_SIZE).map((title) => ({
      title,
      spec: [combo.specBase, title.replace(/\s+nails?$/i, '').toLowerCase()].filter(Boolean).join(', '),
    }));
  }
  // specBase нужен там, где теги не передают сам оттенок или мотив: страница
  // «burgundy» размечена как color:red, и без него мастер получил бы «red».
  const base = combo.specBase ?? tagPhrase(combo.tags);
  const noun = combo.h1.replace(/\s*Nail (Designs|Ideas)$/i, '');
  return VARIANT_MATRIX.slice(0, GALLERY_SIZE).map(([label, spec]) => ({
    title: `${label} ${noun} Nails`.replace(/\s+/g, ' '),
    spec: [base, spec].filter(Boolean).join(', '),
  }));
}

function buildCrumbs(combo) {
  const parent = CLUSTER_PARENT[clusterOf(combo)];
  if (parent) {
    return combo.slug === parent.slug
      ? [{ label: 'Home', href: '/' }, { label: 'All Ideas', href: '/ideas/' }, { label: parent.label, href: `/ideas/${parent.slug}/` }]
      : [{ label: 'Home', href: '/' }, { label: parent.label, href: `/ideas/${parent.slug}/` }];
  }
  const crumbs = [{ label: 'Home', href: '/' }];
  for (const axisId of CRUMB_ORDER) {
    const slug = combo.tags[axisId];
    if (!slug) continue;
    const v = axisValue(axisId, slug);
    if (!v) continue;
    crumbs.push({
      label: axisId === 'length' ? `${v.label} Nails` : v.label,
      href: hubHref(axisId, slug),
    });
    if (crumbs.length >= 3) break;
  }
  return crumbs;
}

/**
 * Фильтры над галереей.
 *
 * Каждый пункт: обычная ссылка на существующую страницу. Если у комбинации нет
 * собственного URL, Google её не увидит (RECOMMENDATIONS.md §10), поэтому фильтр
 * никогда не бывает чисто клиентским переключателем.
 */
function buildFilters(combo, all) {
  // Контекст страницы: оси, значение которых есть в её запросе («short french tip» = длина + техника).
  // Остальные теги (белый цвет у френча, квадрат у короткого) случайны и при смене фильтра не держатся.
  const kw = combo.keyword.toLowerCase().replace(/-/g, ' ');
  const context = Object.fromEntries(Object.entries(combo.tags).filter(([axis, v]) => {
    const label = axisValue(axis, v)?.label?.toLowerCase() ?? v;
    return kw.includes(v.replace(/-/g, ' ')) || kw.includes(label);
  }));
  const groups = [];
  for (const axis of AXES) {
    if (axis.id === 'occasion' || !FINDER_AXES.includes(axis.id)) continue;
    const current = combo.tags[axis.id];
    const options = [];
    for (const v of axis.values) {
      if (v.slug === current) { options.push({ label: v.label, href: hubHref(axis.id, v.slug), current: true }); continue; }
      const want = { ...context, [axis.id]: v.slug };
      // Своя страница ровно с этими условиями: ведём на неё.
      const page = all.find((c) => c.slug !== combo.slug && clusterOf(c) === clusterOf(combo)
        && Object.entries(want).every(([a, val]) => c.tags[a] === val)
        && Object.keys(c.tags).filter((a) => a !== 'shape' && a !== 'color').every((a) => a in want));
      // Или страница шире текущих условий, но с выбранным значением (pink french tip для short french + pink).
      const broader = page ?? all.find((c) => c.slug !== combo.slug && clusterOf(c) === clusterOf(combo)
        && c.tags[axis.id] === v.slug
        && Object.entries(c.tags).every(([a, val]) => a === axis.id || want[a] === val)
        && Object.keys(c.tags).length >= 2);
      if (broader) { options.push({ label: v.label, href: `/ideas/${broader.slug}/`, hint: shortName(broader.h1) }); continue; }
      // Иначе: подборщик с теми же условиями, если там есть хоть один дизайн.
      if (clusterOf(combo) !== 'hands') continue;
      const n = countMatches(want);
      if (n > 0) options.push({ label: v.label, href: finderHref(want), hint: `${n} design${n === 1 ? '' : 's'}`, rel: 'nofollow' });
    }
    if (options.filter((o) => !o.current).length === 0) continue;
    groups.push({
      id: axis.id,
      label: axis.label,
      currentLabel: current ? axisValue(axis.id, current)?.label ?? 'Any' : 'Any',
      options: options.slice(0, 10),
    });
  }
  return groups;
}

function sharesAnotherAxis(a, b, exceptAxis) {
  return Object.keys(b.tags).some((k) => k !== exceptAxis && a.tags[k] === b.tags[k]);
}


/**
 * Кластер страницы. По умолчанию «руки»; педикюр помечен явно через cluster.
 * Кластеры не перемешиваются: снимок стопы среди карточек с кистями ломает и
 * ожидание пользователя, и единый визуальный стандарт галереи.
 */
const clusterOf = (c) => c.cluster ?? 'hands';

/**
 * Есть ли у страницы первое изображение.
 *
 * Каталог всегда обгоняет съёмку, поэтому на витринах - главная, хабы, полный
 * каталог - страницы с обложкой идут первыми. Иначе публикация новой волны
 * выбивает с главной готовые карточки и заменяет их плейсхолдерами.
 * Порядок восстанавливается сам, как только файлы появляются в папке.
 */
const hasCover = (c) => Boolean(scanImageDir(`ideas/${c.slug}`)[0]) || artistItemsForCombo(c.slug).length > 0;

/** Сравнение для витрин: сначала с обложкой, потом featured, потом по объёму. */
export const byReadiness = (a, b) =>
  (hasCover(b) ? 1 : 0) - (hasCover(a) ? 1 : 0) ||
  (b.featured ? 1 : 0) - (a.featured ? 1 : 0) ||
  b.volume - a.volume;

/**
 * У кластера, отличного от рук, свой родитель в хлебных крошках: голова
 * кластера, а не хаб оси. «Summer Toe Nail Designs» логичнее вести к
 * «Toe Nail Designs», чем к /season/summer/, где лежат кисти.
 */
const CLUSTER_PARENT = {
  toes: { slug: 'toe-nail-designs', label: 'Toe Nails' },
};

/** Насколько две комбинации «соседние»: совпадение по тегам. */
function meshScore(a, b) {
  if (clusterOf(a) !== clusterOf(b)) return 0;
  // Кластер педикюра маленький, поэтому его страницы связаны между собой
  // по факту принадлежности, даже когда теги не пересекаются.
  let score = clusterOf(a) === 'hands' ? 0 : 2;
  for (const [axis, val] of Object.entries(a.tags)) {
    if (b.tags[axis] === val) score += axis === 'length' ? 1 : 2;
  }
  return score;
}

function buildRelated(combo, all, limit = 8) {
  return all
    .filter((c) => c.slug !== combo.slug)
    .map((c) => ({ c, score: meshScore(combo, c) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.c.volume - a.c.volume)
    .slice(0, limit)
    .map((x) => x.c);
}

/** Ссылки-хабы, на которые страница ссылается вверх. */
function buildHubLinks(combo) {
  return Object.entries(combo.tags)
    .map(([axisId, slug]) => {
      const v = axisValue(axisId, slug);
      if (!v) return null;
      return { axis: AXIS_BY_ID[axisId].label, label: v.label, href: hubHref(axisId, slug) };
    })
    .filter(Boolean);
}

export function buildGallery(combo) {
  const dir = `ideas/${combo.slug}`;
  const files = scanImageDir(dir);
  const variants = buildVariants(combo);
  const visibleVariants = files.length ? variants.slice(0, files.length) : variants;
  // id привязан к номеру файла, а не к позиции в галерее: когда работы мастеров
  // встают в начало, сохранённые пользователем карточки не съезжают на чужие.
  const own = visibleVariants.map((v, i) => ({
    id: `${combo.slug}-${i + 1}`,
    title: v.title,
    spec: v.spec,
    tone: toneForSlot(i),
    src: files[i] ?? null,
    alt: `${v.title}: ${v.spec}`,
    slot: i + 1,
    dir,
  }));
  const featured = artistItemsForCombo(combo.slug);
  if (!featured.length) return own;
  // Работы мастеров первыми, первая из них становится обложкой страницы.
  // Сгенерированные кадры добирают галерею до стандартных 12 и уходят в хвост.
  const taken = new Set(featured.map((g) => g.src));
  const fill = own.filter((g) => !taken.has(g.src)).slice(0, Math.max(0, GALLERY_SIZE - featured.length));
  return [...featured, ...fill].map((g, i) => ({ ...g, dir, slot: i + 1 }));
}

function defaultSteps(combo) {
  if (clusterOf(combo) === 'toes') {
    return [
      { title: 'Trim and shape', text: 'Trim straight across, soften sharp corners, and leave enough free edge to avoid pressure at the sides.' },
      { title: 'Prepare the nail plate', text: 'Gently push back cuticles, remove surface oil, and use a toe separator before applying product.' },
      { title: 'Apply thin colour coats', text: `Build ${combo.specBase || 'the chosen colour'} in thin, even layers and keep product away from the sidewalls.` },
      { title: 'Add the big-toe detail', text: 'Place the main accent on the big toe and simplify the smaller nails so the design remains clear at normal viewing distance.' },
      { title: 'Seal and finish', text: 'Cap the free edge with top coat, then moisturise the surrounding skin without flooding the nail.', polish: 'Keep feet out of closed shoes for at least an hour while the polish sets.', gel: 'Cure each layer under the lamp; the finish is set as soon as it comes out.' },
    ];
  }
  return [
    { title: 'Prep', text: 'Shape the nails and gently buff the surface. Push back cuticles and clean with alcohol.' },
    { title: 'Base', text: 'Apply a thin base coat before adding colour.', polish: 'Let it dry for a minute or two.', gel: 'Use a gel base and cure it under an LED lamp.' },
    { title: 'Colour', text: `Build ${tagPhrase(combo.tags) || 'the colour'} in two thin coats rather than one thick one.` },
    { title: 'Seal', text: 'Finish with a top coat, capping the free edge to stop early chipping.' },
    { title: 'Finish', text: 'Add cuticle oil and moisturiser. Reapply oil daily to keep the finish from dulling.' },
  ];
}

function defaultSupplies(combo) {
  if (clusterOf(combo) === 'toes') {
    return [
      { name: 'Smoothing Base Coat', kind: 'polish' },
      { name: 'Colour Polish', kind: 'polish' },
      { name: 'Toe Separators', kind: 'guide' },
      { name: 'Glossy Top Coat', kind: 'polish' },
    ];
  }
  if (combo.tags.technique === 'chrome' || /gold/.test(combo.slug)) {
    return [
      { name: 'Gel Base Colour', kind: 'polish' },
      { name: 'No-Wipe Top Coat', kind: 'polish' },
      { name: /gold/.test(combo.slug) ? 'Gold Powder or Foil' : 'Chrome Powder', kind: 'tool' },
      { name: 'LED or UV Lamp', kind: 'tool' },
    ];
  }
  if (combo.tags.technique === 'french' || /french/.test(combo.slug)) {
    return [
      { name: 'Sheer Base Colour', kind: 'polish' },
      { name: 'Tip Colour', kind: 'polish' },
      { name: 'Fine Liner Brush', kind: 'tool' },
      { name: 'Glossy Top Coat', kind: 'polish' },
    ];
  }
  if (/abstract|art|cherry|dot|bow|snowflake|tropical|flower|cute/.test(combo.slug)) {
    return [
      { name: 'Smoothing Base Coat', kind: 'polish' },
      { name: 'Two or Three Art Colours', kind: 'polish' },
      { name: /dot|cherry|flower/.test(combo.slug) ? 'Dotting Tool' : 'Fine Detail Brush', kind: 'tool' },
      { name: 'Glossy Top Coat', kind: 'polish' },
    ];
  }
  return [
    { name: 'Base Coat', kind: 'polish' },
    { name: 'Colour Polish', kind: 'polish' },
    { name: 'Glossy Top Coat', kind: 'polish' },
    { name: 'Cuticle Oil', kind: 'care' },
  ];
}

function defaultFaq(combo) {
  const name = combo.h1.replace(/\s*Nail (Designs|Ideas)$/i, '').toLowerCase();
  const techniqueAnswers = {
    french: { q: `How thin should the tip line be?`, a: 'On short nails, keep the line to 1 to 2 mm. Medium and long nails can carry a wider tip without making the nail bed look shorter.' },
    gel: { q: `Does this design need a gel lamp?`, a: 'Only gel products need curing. Regular polish can create the same colour layout, but it usually lasts several days to a week instead of 2 to 3 weeks.' },
    chrome: { q: `Why does chrome need a gel base?`, a: 'Chrome powder needs a smooth, partly cured no-wipe surface to grip evenly. Regular polish rarely gives the same clean reflection.' },
    'cat-eye': { q: `What creates the moving cat-eye line?`, a: 'A magnet pulls metallic particles into a narrow band before the gel is cured. Holding the magnet closer makes the line sharper.' },
    ombre: { q: `How do you keep the fade smooth?`, a: 'Use thin layers and overlap the two colours while they are still workable. Several light passes look cleaner than one heavy blend.' },
  };
  const shapeAnswers = {
    almond: { q: `Does almond need extra length?`, a: 'A soft almond can work at medium length. Very short nails usually suit oval or squoval better because there is not enough free edge to form the taper.' },
    square: { q: `How do square nails avoid corner chips?`, a: 'Keep the corners slightly softened, cap the free edge with top coat, and file snags before they turn into splits.' },
    coffin: { q: `Do coffin nails need extensions?`, a: 'Usually, yes. The side taper and flat tip need enough length to keep their proportions and strength.' },
  };
  const colourAnswers = {
    black: { q: `Is glossy or matte black easier to wear?`, a: 'Glossy black is easier to maintain because oil marks and edge wear are less obvious. Matte black needs more careful cleaning.' },
    pink: { q: `Which pink hides regrowth best?`, a: 'A sheer milky pink close to the natural nail bed grows out most softly. Hot pink gives more contrast and needs a cleaner cuticle line.' },
    red: { q: `How do I choose the right red?`, a: 'Blue-red shades look crisp and classic; warmer tomato and coral reds feel brighter. Burgundy softens a long or angular shape.' },
    nude: { q: `How should a nude shade match the skin?`, a: 'Match the undertone rather than trying to copy the exact depth. A little contrast keeps the nail from disappearing into the hand.' },
    white: { q: `How do I keep white polish from looking streaky?`, a: 'Use two or three thin coats over a smoothing base. Thick white layers cure unevenly and make the surface look bulky.' },
  };
  const contextual = combo.seoFaq ?? techniqueAnswers[combo.tags.technique]
    ?? shapeAnswers[combo.tags.shape]
    ?? colourAnswers[combo.tags.color]
    ?? { q: `What is the easiest way to adapt this look?`, a: 'Keep the main colour and simplify the accent work. One detailed nail per hand usually gives the same effect with less upkeep.' };

  return [
    { q: `How long do ${name} nails last?`, a: `The expected wear is ${combo.glance?.wear ?? '2–3 weeks'}. Regular polish usually lasts less than gel, while extensions need an infill as the natural nail grows.` },
    contextual,
    { q: `What shape works best for ${name} nails?`, a: `${joinShapes(combo.glance?.bestShape ?? 'Square, almond')} give this design the clearest proportions without adding unnecessary length.` },
    { q: `How much do ${name} nails cost at a salon?`, a: `A typical appointment is ${combo.glance?.price ?? '$40 – $70'}. Detailed art, removal, repairs, and extensions can increase the final price.` },
  ];
}

function defaultWhy(combo) {
  const insights = {
    length: {
      short: 'Short nails keep the free edge out of the way and put more visual weight on colour and finish. Fine details, narrow tips, and sheer bases preserve length without relying on extensions.',
    },
    shape: {
      almond: 'Almond sidewalls taper gradually, so the eye follows a longer line through the fingertip. A soft point keeps that effect wearable and avoids the fragility of a stiletto tip.',
      square: 'A square outline uses the full width of the natural nail for strength. The flat tip gives block colour and linear details a clean edge, especially at short lengths.',
      coffin: 'Coffin nails balance a tapered sidewall with a flat tip. The broad centre gives saturated colour room to read, while the narrowing sides keep the shape from looking heavy.',
    },
    color: {
      black: 'Black creates the strongest contrast against the skin and makes the outline of the nail immediately visible. A controlled shine or one reflective accent prevents the surface from looking flat.',
      pink: 'Pink can sit close to the natural nail bed or create a bright colour statement, depending on opacity. That range makes it easy to adjust the same idea from workday to holiday wear.',
      red: 'Red holds its colour identity in every finish, from sheer cherry to opaque burgundy. The exact undertone changes the mood more than extra decoration does.',
      nude: 'A nude base reduces the contrast at the cuticle, so regrowth looks softer. Matching undertone rather than exact skin depth keeps the result natural without making the nail disappear.',
      white: 'White gives fine lines and clean negative space maximum definition. Thin coats are important because opaque white shows ridges and uneven application more quickly than softer shades.',
    },
    technique: {
      french: 'A French tip defines the free edge without covering the whole nail. Adjusting the line width changes the proportions, which is why a micro tip works especially well on short nails.',
      gel: 'Gel holds a smooth surface and sealed edge longer than regular polish. That durability suits short nails that take frequent contact from typing, cleaning, and everyday work.',
      chrome: 'Chrome reflects the surrounding light instead of reading as one flat colour. Pearl powders soften the effect, while mirror powders make the nail shape more prominent.',
      'cat-eye': 'Cat-eye gel creates depth with a magnetic band rather than painted detail. The line shifts as the hand moves, so the design stays visible in both photographs and everyday light.',
      ombre: 'An ombre fade removes the hard boundary between two shades. A nude-to-white blend disguises regrowth, while brighter colour pairings make the gradient the main feature.',
    },
    season: {
      summer: 'Summer designs benefit from clear colour and uncomplicated details that still read in bright daylight. Coral, white, aqua, and sheer pink also pair easily with short practical shapes.',
    },
    occasion: {
      christmas: 'Christmas nails work best when festive colour is balanced with a finish you can wear beyond one event. Red, green, gold, and fine snowflake details stay recognisable without covering every nail.',
      wedding: 'Wedding guest nails should photograph cleanly without competing with clothes, jewellery, or the bride. Sheer bases and precise details also make chips and regrowth less noticeable across a long weekend.',
    },
  };

  const paragraphs = ['occasion', 'season', 'technique', 'shape', 'color', 'length']
    .map((axis) => insights[axis]?.[combo.tags[axis]])
    .filter(Boolean)
    .slice(0, 2);

  if (paragraphs.length < 2) paragraphs.push(combo.answer);
  return paragraphs;
}

/** Строка для мастера: то, что копирует кнопка «Copy for salon». */
export function salonSpec(item, combo) {
  return item.spec ? titleCaseSpec(item.spec) : titleCaseSpec(tagPhrase(combo.tags));
}

function titleCaseSpec(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Короткое имя комбинации без хвоста «Nail Designs / Nail Ideas».
 * Все заголовки на странице строятся из него + « Nails», а не через склейку на месте:
 * иначе на части из 375 страниц получается «Short French Tip Tips Work».
 */
export function shortName(h1) {
  return h1.replace(/\s*Nail\s+(Designs|Ideas)$/i, '').replace(/\s*Nails$/i, '').trim();
}

/** Полностью достроенная комбинация. */
/** Обрезка по границе слова: без «...salon costs, and tips for choosing the right finish. Brow». */
function clip(text, max) {
  if (text.length <= max) return text;
  const cut = text.slice(0, max + 1).replace(/\s+\S*$/, '');
  return cut.replace(/[,;:]$/, '');
}

/** «Square, round, almond» → «Square, round and almond» для подлежащего во множественном числе. */
function joinShapes(list) {
  const parts = list.split(/\s*,\s*/).filter(Boolean);
  if (parts.length < 2) return parts[0] ?? list;
  const tail = parts.pop().toLowerCase();
  return `${parts.join(', ')} and ${tail}`;
}

export function enrich(raw, all = COMBOS) {
  const combo = { ...raw, ...(CONTENT_OVERRIDES[raw.slug] ?? {}) };
  const name = shortName(combo.h1);
  return {
    ...combo,
    name,
    nameNails: `${name} Nails`,
    href: `/ideas/${combo.slug}/`,
    crumbs: buildCrumbs(combo),
    gallery: buildGallery(combo),
    filters: buildFilters(combo, all),
    related: buildRelated(combo, all).map((c) => ({
      slug: c.slug,
      h1: c.h1,
      name: shortName(c.h1),
      nameNails: `${shortName(c.h1)} Nails`,
      href: `/ideas/${c.slug}/`,
      dir: `ideas/${c.slug}`,
    })),
    hubLinks: buildHubLinks(combo),
    steps: combo.steps ?? defaultSteps(combo),
    supplies: combo.supplies ?? defaultSupplies(combo),
    faq: combo.faq ?? defaultFaq(combo),
    why: combo.why ?? defaultWhy(combo),
    guideTitle: combo.guideTitle ?? `How to Choose ${name} Nails`,
    guide: combo.guide ?? combo.answer,
    metaDescription: combo.metaDescription ?? clip(`${combo.answer} Browse practical ideas, colour options, wear times, salon costs, and tips for choosing the right finish.`, 158),
    glance: combo.glance ?? { wear: '2–3 weeks', bestShape: 'Square, almond', salonTime: '45–60 minutes', price: '$40 – $70' },
    meta: combo.meta ?? { bestFor: 'Any length', lasts: '2–3 weeks', difficulty: 'Medium' },
    relatedSearches: (combo.relatedSearches ?? []).map((q) => ({ label: q, href: `/search/?q=${encodeURIComponent(q)}` })),
  };
}

export const allCombos = () => COMBOS.map((c) => enrich(c));

export const comboBySlug = (slug) => {
  const found = COMBOS.find((c) => c.slug === slug);
  return found ? enrich(found) : null;
};

/** Комбинации, относящиеся к значению оси: для страницы хаба. */
export const combosForAxis = (axisId, valueSlug) =>
  COMBOS.filter((c) => clusterOf(c) === 'hands' && c.tags[axisId] === valueSlug)
    .sort(byReadiness)
    .map((c) => enrich(c));

/** Витрина главной. */
export const featuredCombos = (limit = 16) =>
  [...COMBOS]
    .filter((c) => clusterOf(c) === 'hands')
    .sort(byReadiness)
    .slice(0, limit)
    .map((c) => enrich(c));

export { titleCase };
