/**
 * Бриф на генерацию изображений.
 *
 * Проходит по каталогу, смотрит, какие слоты уже закрыты файлами в public/images,
 * и печатает markdown-таблицу на недостающие: папка, номер слота, тон кожи и
 * описание кадра. Запуск: npm run brief > IMAGE-BRIEF.md
 */
import { allCombos } from '../src/lib/combos.js';
import { AXES } from '../src/data/taxonomy.js';
import { scanImageDir } from '../src/lib/images.js';

const combos = allCombos().sort((a, b) => b.volume - a.volume);
const out = [];

out.push('# Бриф на изображения');
out.push('');
out.push('Сгенерирован из каталога: `npm run brief > IMAGE-BRIEF.md`. Перегенерируйте');
out.push('после добавления страниц — закрытые слоты из списка исчезнут сами.');
out.push('');
out.push('## Единый стандарт кадра');
out.push('');
out.push('Одинаковые во всех кадрах: ракурс кисти, расстояние, направление света, фон,');
out.push('реалистичная анатомия (пять пальцев, ровные лунки). Формат 3:4, 900×1200 и выше,');
out.push('`.webp`, превью ≤ 60 КБ. Тон кожи задан по слоту — он ротируется');
out.push('`light → medium → tan → deep`, это и доверие в нише, и отдельный пласт запросов.');
out.push('');
out.push('**Педикюр — отдельный стандарт.** Страницы кластера `toes` помечены ниже.');
out.push('Стопа сверху под углом, обе ноги или одна крупно, нейтральный пол или полотенце,');
out.push('пять пальцев, ровные ногтевые пластины, никакой обуви в кадре. Смешивать эти');
out.push('кадры со снимками кистей нельзя — на сайте они и не встречаются в одной сетке.');
out.push('');

let missing = 0;
let done = 0;

for (const c of combos) {
  const rows = c.gallery.filter((g) => !g.src);
  done += c.gallery.length - rows.length;
  if (!rows.length) continue;
  missing += rows.length;
  out.push(`### ${c.h1}`);
  out.push('');
  out.push(`Папка: \`public/images/${c.gallery[0].dir}/\` · запрос: «${c.keyword}» · ${c.volume.toLocaleString('ru-RU')}/мес, KD ${c.kd}` + (c.cluster === 'toes' ? ' · **педикюр, кадр стопы**' : '') + (c.publishBy ? ` · опубликовать до ${c.publishBy}` : ''));
  out.push('');
  out.push('| Файл | Тон кожи | Что в кадре |');
  out.push('|---|---|---|');
  for (const g of rows) {
    out.push(`| \`${String(g.slot).padStart(2, '0')}.webp\` | ${g.tone} | ${g.spec} |`);
  }
  out.push('');
}

// плитки осей
const axisRows = [];
for (const a of AXES) {
  const dirs = [`axes/${a.id}`, ...a.values.map((v) => `axes/${a.id}-${v.slug}`)];
  for (const d of dirs) {
    if (scanImageDir(d).length === 0) axisRows.push([d, a.label]);
  }
}
if (axisRows.length) {
  out.push('### Плитки осей');
  out.push('');
  out.push('Одна картинка на папку, пропорции 5:4 (для поводов на главной — 3:2).');
  out.push('');
  out.push('| Папка | Ось |');
  out.push('|---|---|');
  for (const [d, label] of axisRows) out.push(`| \`public/images/${d}/\` | ${label} |`);
  out.push('');
  missing += axisRows.length;
}

out.unshift(`> Закрыто слотов: **${done}** · осталось снять: **${missing}**`, '');
console.log(out.join('\n'));
