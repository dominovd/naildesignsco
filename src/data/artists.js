/**
 * Мастера, чьи работы опубликованы на сайте.
 *
 * Мастер попадает сюда только после письменного согласия: письмо на hello@ по шаблону
 * со страницы /for-nail-artists/ или переписка в директе @nail.designsco. Без записи
 * consent сборка падает, поэтому опубликовать мастера «на потом оформим» нельзя.
 *
 * Фото лежат в public/images/artists/<slug>/, по одному фото на одну страницу коллекции.
 * На странице коллекции работы мастеров идут первыми, сгенерированные кадры добирают
 * галерею до 12 и уходят в хвост.
 *
 * Снять мастера за 48 часов, как обещано на /for-nail-artists/: поставить hidden: true
 * и задеплоить. Он исчезает со всех страниц сразу. Файлы и запись удалить следующим шагом.
 *
 * Пример записи:
 *
 * {
 *   slug: 'jane-doe',                         // адрес /artists/jane-doe/
 *   name: 'Jane Doe',
 *   handle: 'janedoe.nails',                  // без @
 *   instagram: 'https://www.instagram.com/janedoe.nails/',
 *   booking: 'https://janedoe.glossgenius.com/', // необязательно; без Instagram обязательно
 *   city: 'Austin',
 *   country: 'US',
 *   specialties: ['Short gel', 'Micro French'],
 *   note: 'Короткая фраза от мастера о себе, своими словами. Необязательно.',
 *   consent: {
 *     date: '2026-12-20',                     // когда получено согласие
 *     channel: 'email hello@naildesignsco.com', // где лежит подтверждение
 *     scope: 'photos listed below, name, handle, city, booking link',
 *   },
 *   photos: [
 *     {
 *       file: 'french-01.webp',               // public/images/artists/jane-doe/french-01.webp
 *       page: 'short-french-tip-nails',        // slug существующей коллекции
 *       title: 'Micro French on Short Square Nails',
 *       spec: 'short square, white micro french tip, glossy gel',
 *     },
 *   ],
 * }
 */
export const ARTISTS = [];

/** Сколько фото нужно, чтобы страница мастера открылась для индекса. Меньше: noindex, вне sitemap. */
export const PROFILE_MIN_PHOTOS = 4;

/**
 * Сколько мастеров с открытой страницей нужно, чтобы открыть каталог /artists/,
 * ссылку на него в подвале и блок «Featured artists» на /for-nail-artists/.
 * Пустой или полупустой каталог работает против аутрича, поэтому до порога его не видно.
 */
export const CATALOG_MIN_ARTISTS = 5;
