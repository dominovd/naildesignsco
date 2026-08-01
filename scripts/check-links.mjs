/**
 * Проверка внутренних ссылок по собранному dist/.
 * Запуск: npm run check:links (после npm run build)
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve('dist');
const pages = [];

(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
})(DIST);

const exists = (href) => {
  const clean = href.split('#')[0].split('?')[0];
  if (!clean.startsWith('/')) return true;
  const asDir = path.join(DIST, clean, 'index.html');
  const asFile = path.join(DIST, clean);
  return fs.existsSync(asDir) || fs.existsSync(asFile);
};

let broken = 0;
let checked = 0;

for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  const hrefs = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
  for (const href of new Set(hrefs)) {
    if (href.startsWith('//') || href.startsWith('/_astro/')) continue;
    checked++;
    if (!exists(href)) {
      broken++;
      console.log(`✗ ${path.relative(DIST, page)} → ${href}`);
    }
  }
}

console.log(`\n${pages.length} pages, ${checked} internal links checked, ${broken} broken.`);
process.exit(broken ? 1 : 0);
