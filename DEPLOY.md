# Как выложить проект

Ниже — путь от папки на диске до работающего сайта на Vercel. Все команды
выполняются в папке `nail/` (там, где лежит `package.json`).

---

## 1. Первый пуш в GitHub

Проверьте, что репозитория ещё нет:

```bash
cd ~/Documents/Claude/Projects/naildesignsco.com/nail
git status
```

`fatal: not a git repository` — значит начинаем с нуля:

```bash
git init -b main
git add .
git commit -m "Astro scaffold: home, hubs, combo template, tools, sitemap"
```

`.gitignore` уже в проекте — `node_modules/`, `dist/` и `.astro/` в коммит не
попадут. Убедитесь перед пушем:

```bash
git status --short        # node_modules/ и dist/ не должны быть в списке
```

Дальше — создание репозитория. Через GitHub CLI это одна команда:

```bash
gh auth login             # один раз на машине
gh repo create naildesignsco --private --source=. --remote=origin --push
```

Если `gh` не установлен (`brew install gh`), сделайте репозиторий руками на
github.com → New repository, **без** README, .gitignore и лицензии, и подключите:

```bash
git remote add origin https://github.com/<ваш-логин>/naildesignsco.git
git push -u origin main
```

## 2. Последующие пуши

```bash
git add .
git commit -m "Add 20 pages from wave 1"
git push
```

Изображения — обычные файлы в `public/images/`, они коммитятся вместе с кодом.
Когда каталог дорастёт до сотен картинок, репозиторий начнёт тяжелеть: с этого
момента имеет смысл перенести их в объектное хранилище или на CDN и оставить в
репозитории только код.

## 3. Подключение к Vercel

1. vercel.com → **Add New → Project** → импортировать репозиторий с GitHub.
2. Framework Preset определится как **Astro** сам. Build command `npm run build`,
   output directory `dist` — менять ничего не нужно.
3. **Deploy.**

Дальше каждый `git push` в `main` разворачивает продакшн автоматически, а пуш в
любую другую ветку даёт превью-ссылку.

Через CLI то же самое:

```bash
npm i -g vercel
vercel            # превью-деплой
vercel --prod     # продакшн
```

## 4. Домен

Vercel → Project → **Settings → Domains** → добавить `naildesignsco.com`.
Vercel покажет, какие записи прописать у регистратора (обычно `A` на их IP для
корня и `CNAME` на `cname.vercel-dns.com` для `www`). Выберите, какая версия
основная — с `www` или без, — и оставьте на второй редирект. HTTPS Vercel
выпускает сам.

После того как домен заработает, проверьте, что в `astro.config.mjs` в поле
`site` стоит именно он: от этого зависят канонические URL и sitemap.

## 5. Аналитика

`@vercel/analytics` уже подключён в `BaseLayout.astro`. Дополнительно нужно
включить сбор в панели: Vercel → Project → **Analytics → Enable**. До этого
скрипт грузится, но данные не пишутся.

Google Tag Manager (`GTM-KR35GBRK`, задаётся в `src/data/site.js`) выводится в `<head>` только
в продакшен-сборке (`VERCEL_ENV=production`): Preview и локальная разработка в статистику не
попадают. Настройка событий кликов по мастерам: `ARTISTS.md`, раздел про учёт переходов.

Speed Insights намеренно не подключён — это отдельный пакет и отдельный скрипт.
Если понадобится: `npm i @vercel/speed-insights` и `<SpeedInsights />` рядом с
`<Analytics />`.

## 6. Search Console

Мета-тег подтверждения уже стоит на всех страницах (значение — в
`src/data/site.js`). После первого деплоя:

1. search.google.com/search-console → добавить ресурс → **URL prefix** →
   `https://naildesignsco.com`.
2. Способ подтверждения — **HTML tag**. Тег уже на месте, просто нажмите Verify.
3. Отправьте карту сайта: `sitemap-index.xml`.

Мета-тег после подтверждения не удаляйте — верификация слетит.

То же самое стоит сделать в Bing Webmaster Tools: он умеет импортировать ресурс
прямо из Search Console, отдельного тега не потребуется.

---

## Чек-лист перед первым продакшн-деплоем

- [ ] `site` в `astro.config.mjs` — реальный домен
- [ ] `npm run build && npm run check:links` проходят без ошибок
- [ ] `privacy.astro` и `terms.astro` вычитаны (сейчас заглушки)
- [ ] Рекламный провайдер и согласие для EEA/UK настроены, если реклама включается сразу
- [ ] Изображения хотя бы для страниц первой волны на месте
