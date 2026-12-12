/**
 * Черновики текстов для /ideas/ страниц через DeepSeek.
 *
 * Берёт обогащённые данные страницы (src/lib/combos.js), факты (content/facts.md),
 * правила ключа (content/keyword-rules.md) и задачи (content/briefs.json), просит
 * DeepSeek вернуть новые поля и пишет черновики в output/content-drafts/.
 * Исходники НЕ меняются: черновики проверяются и вносятся вручную.
 *
 *   node scripts/content-drafts.mjs                       все slug из briefs._slugs
 *   node scripts/content-drafts.mjs chrome-nails ombre-nails
 *   node scripts/content-drafts.mjs --set wave3              новые страницы волны 3
 *   DEEPSEEK_MODEL=deepseek-reasoner node scripts/content-drafts.mjs
 *
 * Запускать из корня nail/. Нужен DEEPSEEK_API_KEY в .env (или в окружении). Node 18+.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
process.chdir(ROOT); // src/lib/images.js ищет public/images от cwd

for (const f of ['.env', '.env.local']) {
  const p = path.join(ROOT, f);
  if (!fs.existsSync(p)) continue;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*DEEPSEEK_API_KEY\s*=\s*"?([^"\s]+)"?/);
    if (m) process.env.DEEPSEEK_API_KEY ||= m[1];
  }
}
const KEY = process.env.DEEPSEEK_API_KEY;
if (!KEY) { console.error('DEEPSEEK_API_KEY missing: add it to nail/.env'); process.exit(1); }
const MODEL = process.env.DEEPSEEK_MODEL || 'deepseek-chat';

const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const FACTS = read('content/facts.md');
const RULES = read('content/keyword-rules.md');
const BRIEFS = JSON.parse(read('content/briefs.json'));
const OUT = path.join(ROOT, 'output/content-drafts');
fs.mkdirSync(OUT, { recursive: true });

const { allCombos, enrich } = await import(path.join(ROOT, 'src/lib/combos.js'));
const { WAVE_3_PENDING } = await import(path.join(ROOT, 'src/data/combos.js'));
// Страницы волны 3 без обложки ещё не в каталоге, но тексты для них готовим заранее.
const COMBOS = Object.fromEntries([...allCombos(), ...WAVE_3_PENDING.map((c) => enrich(c))].map((c) => [c.slug, c]));

const SYSTEM = `You write English copy for naildesignsco.com, a catalogue of nail design ideas for people choosing their next manicure.
You get the site facts, keyword rules, one page's current content as JSON, and tasks.
Return JSON only:
{"guideTitle":"...","guide":["paragraph", "..."],"why":["paragraph","paragraph"],"faq":[{"q":"...","a":"..."}],"metaDescription":"...","answer":"... (only if the task or keyword rules require a change, else omit)","notes":["anything you could not do without inventing facts"]}

Hard rules:
- Every claim must follow from the facts or the page data. Never invent numbers, studies, trends, quotes, experts, reviews, brand names or popularity claims. If you need a fact that is missing, leave it out and say so in "notes".
- Do not describe the images as real client work or photos by an artist. No "our nail techs", "our experts", "we tested".
- Style: a nail tech explaining to a client. Short sentences. Concrete: widths, shapes, shades, finishes, what to tell the salon. No filler openers ("When it comes to", "Whether you're"). No marketing words (stunning, elevate, effortless, timeless, must-have, game-changer, perfect for everyone).
- No em dash (—) and no en dash (–) anywhere, also not in ranges: write "2 to 3 weeks".
- British spelling as on the site: colour, favourite.
- Keep the page's own numbers (price, salon time, wear) as they are. Do not add new prices.
- Gel and regular polish are different: never mix "cure" and "dry" in one instruction.
- Keywords: lowercase inside sentences, Title Case only in guideTitle. A keyword must never make a sentence awkward.`;

async function ask(user) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const r = await fetch('https://api.deepseek.com/chat/completions', {
        method: 'POST',
        signal: AbortSignal.timeout(150000), // зависший запрос не должен останавливать всю партию
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
        body: JSON.stringify({
          model: MODEL, temperature: 0.4, max_tokens: 6000,
          response_format: { type: 'json_object' },
          messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }],
        }),
      });
      if (r.ok) {
        const j = await r.json();
        return JSON.parse(j.choices[0].message.content);
      }
      console.warn(`  HTTP ${r.status} ${(await r.text()).slice(0, 200)}, retry ${attempt}`);
    } catch (e) { console.warn(`  ${e.message}, retry ${attempt}`); }
    await new Promise((res) => setTimeout(res, 3000 * attempt));
  }
  throw new Error('DeepSeek failed 3 times');
}

// Текст страницы, который считается для плотности ключа.
const pageText = (c) => [c.answer, c.guideTitle, ...[].concat(c.guide), ...c.why,
  ...c.faq.flatMap((f) => [f.q, f.a]), ...c.steps.flatMap((s) => [s.title, s.text])].join('\n');
const words = (t) => (t.match(/[A-Za-z0-9']+/g) || []).length;
const variantsOf = (kw) => {
  const base = kw.toLowerCase().replace(/\s+designs?$/, '');
  return [...new Set([kw.toLowerCase(), base, base.replace(/ nails$/, ' nail'), base.replace(/ nails$/, '')])]
    .filter((v) => v.split(' ').length >= 2);
};
const countKw = (text, kw) => {
  const t = text.toLowerCase().replace(/-/g, ' ');
  // самый длинный вариант первым, найденное вырезается, чтобы не считать дважды
  let n = 0, rest = t;
  for (const v of variantsOf(kw).sort((a, b) => b.length - a.length)) {
    const parts = rest.split(v); n += parts.length - 1; rest = parts.join(' ');
  }
  return n;
};

const BANNED = /\b(stunning|elevate|effortless(ly)?|timeless|must-have|game.?changer|seamless|whether you're|when it comes to|our (experts|nail techs|team)|we tested|by far|by a wide margin|most popular|studies|research shows|\d+%)/i;
function problems(draft, c) {
  const out = [];
  const { notes, ...copy } = draft; // заметки DeepSeek не проверяем: в них он цитирует исходные данные
  const all = JSON.stringify(copy);
  if (/[—–]/.test(all)) out.push('dash');
  const b = all.match(BANNED); if (b) out.push(`banned: "${b[0]}"`);
  const md = draft.metaDescription || '';
  if (md.length < 120 || md.length > 160) out.push(`metaDescription ${md.length} chars`);
  if (!Array.isArray(draft.guide) || draft.guide.length < 2) out.push('guide: need 2-3 paragraphs');
  if (!Array.isArray(draft.faq) || draft.faq.length < 5) out.push(`faq: ${draft.faq?.length ?? 0} items`);
  // новые числа, которых нет ни в фактах, ни в данных страницы
  const known = FACTS + JSON.stringify(c);
  const nums = [...new Set(all.match(/\$?\d[\d,.]*/g) || [])].filter((n) => !known.includes(n));
  if (nums.length) out.push(`numbers not in facts/page: ${nums.join(', ')}`);
  // повтор answer в guide
  const ans = c.answer.toLowerCase().split(/(?<=\.)\s+/).filter((s) => s.length > 40);
  if (ans.some((s) => [].concat(draft.guide).join(' ').toLowerCase().includes(s.slice(0, 60)))) out.push('guide repeats answer');
  return out;
}

// --set wave3: список из briefs._wave3 вместо _slugs
const argv = process.argv.slice(2);
const si = argv.indexOf('--set');
const set = si >= 0 ? argv.splice(si, 2)[1] : null;
const only = argv;
const slugs = only.length ? only : (set ? BRIEFS[`_${set}`] : BRIEFS._slugs);
const report = [];
for (const slug of slugs) {
  const c = COMBOS[slug];
  if (!c) { console.warn(`${slug}: no such page, skipped`); continue; }
  const tasks = [...BRIEFS._default, ...(BRIEFS[slug] || [])];
  const page = {
    h1: c.h1, keyword: c.keyword, tags: c.tags, answer: c.answer, meta: c.meta, glance: c.glance,
    variants: c.variants, steps: c.steps, guideTitle: c.guideTitle, guide: c.guide, why: c.why,
    faq: c.faq, metaDescription: c.metaDescription,
  };
  console.log(`${slug}: asking ${MODEL}...`);
  const user = `# Site facts\n${FACTS}\n\n# Keyword rules\n${RULES}\n\n# Tasks\n${tasks.map((t, i) => `${i + 1}. ${t}`).join('\n')}\n\n# Current page (${c.href})\n\`\`\`json\n${JSON.stringify(page, null, 2)}\n\`\`\``;
  let draft;
  try { draft = await ask(user); } catch (e) { console.error(`  ${e.message}`); continue; }

  const after = { ...c, ...Object.fromEntries(Object.entries(draft).filter(([k]) => k in page)) };
  const before = pageText(c), next = pageText(after);
  const kw = {
    keyword: c.keyword,
    before: { count: countKw(before, c.keyword), per1000: +(countKw(before, c.keyword) / words(before) * 1000).toFixed(1) },
    after: { count: countKw(next, c.keyword), per1000: +(countKw(next, c.keyword) / words(next) * 1000).toFixed(1) },
    faqWithKw: (draft.faq || []).filter((f) => countKw(f.q, c.keyword)).length,
  };
  const issues = problems(draft, page);
  fs.writeFileSync(path.join(OUT, `${slug}.json`), JSON.stringify({ slug, model: MODEL, kw, issues, draft }, null, 2));
  console.log(`  kw ${kw.before.per1000} -> ${kw.after.per1000}/1000, FAQ with kw ${kw.faqWithKw}${issues.length ? `, CHECK: ${issues.join('; ')}` : ''}`);

  report.push([
    `## ${slug}`,
    `Keyword "${c.keyword}": ${kw.before.per1000} -> ${kw.after.per1000} per 1000 words, FAQ with keyword ${kw.faqWithKw}`,
    issues.length ? `Check: ${issues.join('; ')}` : 'Checks passed',
    draft.notes?.length ? `Notes from DeepSeek: ${draft.notes.join(' | ')}` : '',
    `### ${draft.guideTitle}`, ...[].concat(draft.guide || []),
    `### Why`, ...(draft.why || []),
    `### FAQ`, ...(draft.faq || []).map((f) => `**${f.q}**\n${f.a}`),
    `### Meta (${(draft.metaDescription || '').length})`, draft.metaDescription || '',
    draft.answer ? `### Answer\n${draft.answer}` : '',
  ].filter(Boolean).join('\n\n'));
}
const file = path.join(OUT, 'REVIEW.md');
fs.writeFileSync(file, `# DeepSeek drafts ${new Date().toISOString().slice(0, 10)} (${MODEL})\n\n${report.join('\n\n---\n\n')}\n`);
console.log(`\nDone: ${path.relative(ROOT, file)}`);
