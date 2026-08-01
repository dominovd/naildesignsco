import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve('public/images');
const EXT = new Set(['.avif', '.webp', '.jpg', '.jpeg', '.png']);

/**
 * Ротация тона кожи по слотам галереи.
 *
 * Это не косметика: разнообразие тона нужно и для доверия в бьюти-нише, и потому,
 * что «nail colors for dark skin / tan skin / pale skin»: самостоятельный пласт
 * запросов. Порядок фиксированный, чтобы набор был предсказуемым на каждой странице.
 */
export const SKIN_TONES = ['light', 'medium', 'tan', 'deep'];

export function toneForSlot(i) {
  return SKIN_TONES[i % SKIN_TONES.length];
}

/**
 * Сканирует public/images/<dir>/ на этапе сборки.
 * Картинок пока нет: вернётся пустой массив, и компонент отрисует плейсхолдер
 * с правильным aspect-ratio. Достаточно положить файлы в папку и пересобрать.
 */
export function scanImageDir(dir) {
  const abs = path.join(ROOT, dir);
  let files;
  try {
    files = fs.readdirSync(abs);
  } catch {
    return [];
  }
  return files
    .filter((f) => EXT.has(path.extname(f).toLowerCase()))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((f) => `/images/${dir}/${f}`);
}

/**
 * Отдаёт источник для слота галереи: реальный файл, если он лежит на диске,
 * иначе null: карточка отрисует плейсхолдер 3:4 с подсказкой, что сюда класть.
 */
export function imageForSlot(dir, index) {
  const found = scanImageDir(dir);
  return found[index] ?? null;
}
