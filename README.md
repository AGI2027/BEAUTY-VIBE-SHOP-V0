# BEAUTY-VIBE-SHOP-V0 — демо-витрина Beauty Vibe

**ДЕМО.** Материалы демонстрационные и не являются публичной офертой (*1). Цены — ориентир (*2), оплата — без списания (*13).
Beauty Vibe — партнёрская бьюти-витрина RUUSA (D2). **Предзаказ оформляется на демо-сайте RUUSA (партнёрский проект)**: кнопки «Предзаказать» ведут на `RUUSA-SHOP-V0/preorder.html?slug=<slug>&from=bvs`; трекинг, рейсы, доставка и сертификаты — страницы RUUSA.

- Публикация: GitHub Pages из `main` (корень) → https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/ (RU) и `/en/` (American English).
- Индексация открыта: `meta robots index, follow` на каждой странице, `robots.txt` — `Allow: /` и Sitemap, `sitemap.xml` с `<lastmod>`, на главной JSON-LD Organization (RUUSA) / WebSite. Хост API заявок — константа `LEADS_URL` в `assets/js/app.js`.
- Public-репозиторий: только поля из allowlist, без закупочных цен, источников, секретов и персональных данных.

## Страницы

| RU | EN | Что |
|---|---|---|
| `index.html` | `en/index.html` | Главная: «Американская бьюти-полка — по предзаказу», разделы, подборки, честная цена, печать «Доставляет RUUSA ✈» |
| `shop.html` | `en/shop.html` | Витрина: поиск, раздел, бренд, цена в США, «Золотая зона», «Без жидкостей», «Наборы»; сортировка по индексу чемодана / цене; фильтры в URL |
| `item-<slug>.html` | `en/item-<slug>.html` | Статическая карточка (34 шт.): заголовок, фото, описание, ориентир цены, JSON-LD Product (RUB, PreOrder) + BreadcrumbList, «Заказать в Telegram» → `t.me/ruusa_bot?start=prod_<slug>`; JS дорисовывает разбивку цены. Старые `product.html?slug=` перенаправляются сюда |
| `product.html?slug=…` | `en/product.html?slug=…` | Карточка: «Товар по цене США $X → N ₽» + «Работа RUUSA (наценка N%)» + предоплата 50% + строка исключений; *5 *8 *10 на карточке; схема чемодана |
| `edits.html` | `en/edits.html` | 4 подборки (60–80 слов): «Только в США», «Новогодние наборы», «Нишевая парфюмерия», «Золотая зона» |
| `how.html` | `en/how.html` | Как работает предзаказ + раскрытие партнёрства |
| `gift.html` | `en/gift.html` | Сертификаты → `RUUSA-SHOP-V0/gift-cards.html` |
| `faq.html` | `en/faq.html` | Подлинность, сроки годности, жидкости, «Честный ЗНАК», таможня, оплата, данные |
| `legal.html` | `en/legal.html` | Правовой статус: все *1–*15, акцент *5 *8 *10 |
| `favorites.html` | `en/favorites.html` | Избранное (localStorage, ключ `bvs:v0:favs`) |
| `404.html` | — | Двуязычная страница «не найдено» |

## SEO и PWA

- Все страницы: canonical, hreflang `ru` / `en-US` / `x-default`, Open Graph и Twitter с `assets/img/og-cover.png` (1200×630), `sitemap.xml` с `lastmod` (включая карточки).
- JSON-LD: Organization + WebSite на главной, BreadcrumbList на витрине и карточках, Product + Offer на карточках.
- PWA: `manifest.webmanifest`, иконки `assets/img/icon-*.png`, `sw.js` (генерирует `scripts/build.mjs` из `scripts/sw.template.js`): network-first для своего домена с офлайн-резервом из кеша; API заявок, Telegram и другие домены не перехватываются. Регистрация — только в `assets/js/app.js`; CSP `worker-src 'self'; manifest-src 'self'`.
- Картинки карточек — `loading="lazy"`, `width`/`height`; веб-шрифтов нет (системные), поэтому preload не нужен.

## Сборка и проверки

Без зависимостей, Node ≥ 20.

```bash
node scripts/build.mjs        # data/catalog.json → data/beauty.json, assets/img/p/*.svg, *.html, en/*.html
node --test tests/*.test.mjs  # расчёт цены, allowlist данных, проверки страниц
bash scripts/check.sh         # всё вместе + build-diff (сгенерированное должно быть закоммичено)
```

E2E по живому стенду и аудит (Lighthouse, axe-core, CLS) — вручную, вне CI: `tests/e2e/README.md`, `tests/audit/README.md`. Отчёт Pass 5 — `docs/QA-REPORT-PASS5.md`.

- `scripts/content.mjs` — тексты RU/EN, подборки, FAQ. `scripts/build.mjs` — шаблоны и генерация; подкатегория (makeup / skincare / body / hair / fragrance) выводится правилами по ключевым словам.
- `data/catalog.json` — публичный каталог RUUSA (123 позиции). На витрину попадают только `bv: true` (косметика и парфюмерия, 34 позиции).
- Цена: `goods = round(round(usd × fx, 2) × (1 + markup), 2)`, `prepay = round(goods × 0,5, 2)`, half-up в целых копейках (`assets/js/pricing.js` = `ruusa_core/pricing.py`). Контрольный вектор: 200 USD × 82,7961 × 1,75 → 28 978,64 ₽, предоплата 14 489,32 ₽.
- Курс: `GET https://ruusashop.pplx.app/port/8000/api/public/fx` (`credentials: 'omit'`, таймаут 12 с, курс вне 30–300 отклоняется); при недоступности — сохранённый курс из каталога с датой (*12).
- Безопасность: meta-CSP (`default-src 'self'; connect-src 'self' https://ruusashop.pplx.app; img-src 'self' data:`), без inline-скриптов и стилей, DOM только через `createElement`/`textContent`, без service worker, CDN и веб-шрифтов, без полей для персональных и платёжных данных.
- Доступность: WCAG 2.2 AA — skip-link, один `h1`, подписи полей, `:focus-visible`, один ненавязчивый ярлык «Демо-версия» в подвале, цели ≥ 24 px, без горизонтальной прокрутки на 375 px.
- CI (`.github/workflows/ci.yml`): `lint-test` (check.sh), `secret-scan` (gitleaks), `links` (lychee, только локальные ссылки; ссылки на RUUSA исключены).
