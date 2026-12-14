# BEAUTY-VIBE-SHOP-V0 — витрина Beauty Vibe

Каталог косметики и парфюмерии из США: 100 позиций, цена «под ключ», заявка в Telegram.
Один исходник собирает два одинаковых сайта.

| Адрес | Как собирается |
|---|---|
| https://beautyvibe.pplx.app | `SITE_URL=https://beautyvibe.pplx.app`, публикация из этого же набора файлов |
| https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/ | `BUILD_OUT=. SITE_URL=https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0`, GitHub Pages из `main`, корень |

Сайты отличаются только `canonical` и `sitemap.xml` (в них подставлен свой адрес). Разметка, стили,
скрипты и страницы идентичны.

## Структура

```text
src/site/build.py        генератор: главная, 100 карточек, /method.html, /info.html, 404, sitemap, robots
src/site/check.py        самопроверки: ссылки, JSON-LD, фото, тексты, реестр прав
src/site/static/         site.css, app.js, img/products/*.jpg (100 фото)
src/data/products.json   каталог: 100 позиций с ценами, весом и статусом цены
src/data/image-rights.json  реестр прав на фото, 100 записей со страницами-источниками
src/tools/pricing.py     калькулятор цен проекта RUUSA.SHOP
index.html, product/, method.html, info.html, assets/, img/, sitemap.xml, robots.txt, 404.html
                         опубликованная сборка (её и отдаёт GitHub Pages)
```

## Сборка и проверка

```bash
# локальный предпросмотр
python3 src/site/build.py && python3 src/site/check.py

# публикация на GitHub Pages (файлы в корне репозитория)
BUILD_OUT=. SITE_URL=https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0 python3 src/site/build.py
BUILD_OUT=. python3 src/site/check.py

# сборка для beautyvibe.pplx.app
SITE_URL=https://beautyvibe.pplx.app python3 src/site/build.py   # результат в dist/
```

`check.py` падает при битых ссылках, отсутствии фото, неполном JSON-LD, расхождении реестра прав
и пропаже ссылки «Информация для клиентов» в подвале. CI (`.github/workflows/ci.yml`) повторяет
эти шаги и проверяет, что опубликованные файлы не расходятся с `src/`.

## Правила контента

- Только преимущества и нейтральные факты: без сравнений с конкурентами, рисков и ограничений.
- Условия заказа не расписываются на страницах: «Все подробности уточняйте у менеджера» с кнопкой в Telegram.
- Первый экран: «Оставить заявку» и «Написать менеджеру».
- Форма — 4 поля и согласие на обработку данных. Данные никуда не отправляются: заявка открывается
  в Telegram с подготовленным текстом, серверной части у сайта нет.
- Отзывы, наличие и сроки не выдумываются. Цены — расчёт по формуле RUUSA.SHOP, статус цены указан у каждой позиции.
- Фото публикуются по политике владельца; права у правообладателей, учёт — в `src/data/image-rights.json`.

## Связь с RUUSA

Монорепозиторий `AGI2027/RUUSA` остаётся местом, где живут бизнес-данные и правила. Если его
публикация сайта (`tools/publish_site.sh`) перезапишет файлы в этом репозитории, сборку нужно
повторить из `src/` — исходник здесь самодостаточен и не требует RUUSA для сборки.
README этот скрипт не перезаписывает.
