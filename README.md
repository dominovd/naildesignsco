# naildesignsco.com

Статический каталог идей маникюра на Astro. Собран под стратегию из
`RECOMMENDATIONS.md`: ниша берётся покрытием комбинаций и скоростью до первой
картинки, а не объёмом текста.

## Запуск

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # dist/
npm run preview
npm run check:links  # проверка внутренних ссылок по dist/
```

Node 20+. Зависимостей две: `astro` и `@astrojs/sitemap`. Стили: чистый CSS,
один файл `src/styles/global.css`. Веб-шрифтов нет: при 12–20 изображениях на
странице вес до первой отрисовки важнее точного дидона. Если он всё же нужен,
положите `.woff2` в `public/fonts/`, добавьте `@font-face` с `font-display: swap`
и поставьте семейство первым в `--font-display`.

## Что где

```
src/data/taxonomy.js     оси каталога: length, shape, color, season, technique, occasion
src/data/combos.js       страницы-комбинации (одна запись = одна страница = один запрос)
src/lib/combos.js        достройка: крошки, галерея, фильтры, меш перелинковки
src/lib/images.js        сканирование public/images на этапе сборки + ротация тона кожи
src/components/          Header, Footer, IdeaCard, FilterBar, AdSlot, FaqBlock, …
src/pages/
  index.astro            главная
  ideas/[slug].astro     шаблон комбинации (11 блоков)
  ideas/index.astro      полный каталог
  [axis]/[value].astro   хаб оси: /shape/almond/, /color/pink/, /length/short/
  [axis]/index.astro     индекс оси: /shape/, /color/, …
  tools/                 квиз формы, подбор цвета
  search.astro           внутренний поиск по search-index.json
  saved.astro            подборка пользователя (localStorage, ничего не уходит на сервер)
public/images/README.md  требования к изображениям и куда их класть
```

## Как добавить страницу

Одна запись в `src/data/combos.js`. Обязательный минимум:

```js
{
  slug: 'summer-almond-nails',
  h1: 'Summer Almond Nail Designs',
  keyword: 'summer almond nail designs',
  volume: 2900, kd: 26, wave: 2,
  tags: { season: 'summer', shape: 'almond' },
  answer: 'Две строки: что это, кому идёт, сколько держится.',
}
```

Всё остальное достроится: хлебные крошки, 12 вариантов галереи, фильтры-ссылки,
соседние комбинации, шаги, FAQ, разметка. Для уникального текста добавьте
`variants`, `steps`, `faq`, `why`, `supplies`, `relatedSearches`: заданные поля
всегда побеждают сгенерированные.

`tags` одновременно отвечает и за перелинковку. Меш считается по совпадению тегов
(`src/lib/combos.js` → `meshScore`), поэтому ручных ссылок вести не нужно.

Кандидаты на 375 страниц лежат в `naildesigns_pagemap.csv` в папке проекта.
Публиковать волнами по 15–25 в неделю, сезонные за 8–10 недель до пика.

Педикюр вынесен в `combos-toes.js` и помечен `cluster: 'toes'` — кластеры не
перемешиваются ни в перелинковке, ни в хабах, ни на главной.

## Решения, зафиксированные в коде

- **3:4 у всех карточек.** Один кроп идёт и в сетку, и в пин 2:3. Место
  резервируется через `aspect-ratio`, что даёт нулевой CLS при подгрузке.
- **Фильтры являются настоящими ссылками.** Выпадающие меню над галереей ведут на
  существующие URL. Чисто клиентский переключатель Google не увидит.
- **Ротация тона кожи по слотам галереи** (`light → medium → tan → deep`).
  Подробности в `public/images/README.md`.
- **Слот под рекламу зарезервирован сразу**, после 8-й карточки. Перед первой
  галереей рекламы нет.
- **`long` и `medium` не являются значениями оси length**: 19K против 212K
  у short. Отдельных веток под них не строим.
- **Хаб без собственных страниц** показывает связанные коллекции, получает
  `noindex` и исключается из sitemap до появления отдельного материала.
- **`/saved/` и `/search/`** имеют `noindex` и исключены из sitemap и robots.txt.

## Разметка

`WebSite` + `SearchAction` на всех страницах; `BreadcrumbList` на внутренних;
`ImageObject` на каждое реальное изображение галереи (вход в image pack, 98%
выдач в нише); `HowTo` на блок шагов; `FAQPage` на блок вопросов;
`CollectionPage` на хабах; `ItemList` на главной.

FAQ-блок оставлен ради пользователей и перелинковки. На rich results в этой
тематике рассчитывать не стоит.

## Что осталось до запуска

- [x] Базовый комплект изображений (`public/images/README.md`)
- [ ] Аналитика и рекламный провайдер в `AdSlot`, согласие для EEA/UK
- [ ] Партнёрские ссылки в блоке «What You'll Need»
- [ ] Обработчик подписки в футере
- [x] Политика конфиденциальности и условия использования
- [ ] Реальный домен в `astro.config.mjs` → `site`
