# RUUSA — карта единого проекта

Один бренд — **RUUSA**. Ветки называются «RUUSA + подназвание».

| Ветка | Что это | Где живёт |
|---|---|---|
| RUUSA | головной проект и логистика | ruusa.shop, админ-панель ru-usa.pplx.app |
| RUUSA beautyvibe | косметика и парфюмерия из США | beautyvibe.pplx.app |
| RUUSA logistics | перевозка США → Россия | админ-панель, каналы |
| RUUSA parcels | посылка в США | админ-панель, категория `parcel` |
| RUUSA archive | база знаний и архив SKU | репозиторий ARCHIVE-BOX |

## Сайты

| Роль | Адрес | Статус |
|---|---|---|
| beautyvibe, основной | https://beautyvibe.pplx.app/ | LIVE, сборка из этого репозитория |
| beautyvibe, резерв | https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/ | LIVE, GitHub Pages из `main` |
| админ-панель | https://ru-usa.pplx.app/ | LIVE, API: `/port/8000/api` |
| головной сайт | https://ruusa.shop/ | LIVE, вне этого репозитория |

## Бот

| Параметр | Значение |
|---|---|
| username | [@beautyvibeshopbot](https://t.me/beautyvibeshopbot) |
| id | 8604907997 |
| имя | RUUSA beautyvibe |
| кнопка меню | WebApp «Каталог» → https://beautyvibe.pplx.app/ |
| команды (ru) | catalog, uhod, makiyazh, parfum, dostavka, manager |
| вебхук | не установлен: отвечает Mini App и менеджер |

## Админ-панель

- Каналы: `telegram` LIVE (@ruusaadminbot, тестовый чат −1005813356984), `vk` и `max` ждут ключи владельца.
- Посты: 60 материалов по 10 в каждый канал (telegram, vk, max, instagram, tiktok, avito), созданы админом 8, утверждены админом 7 — правило двух глаз.
- Публикация постов в каналы: только вручную из панели, после подключения каналов.
- Каталог панели принимает позиции от 90 USD, поэтому beautyvibe-каталог (от 3 100 ₽) живёт на сайте, а не в таблице `products`.

## Логотипы

`brand/svg/*` — векторные мастер-файлы, `brand/png/*` — растр для аватаров каналов и ботов (512 и 256 px) и подписи-локапы.

## Что ждёт владельца

1. Аватар бота: Bot API не даёт ботам менять свою фотографию — загрузить `brand/png/ruusa-beautyvibe-avatar-512.png` в BotFather.
2. Каналы: добавить @beautyvibeshopbot администратором, прислать @username каналов — тогда посты уйдут из панели, а аватары каналов выставит `setChatPhoto`.
3. Второй бот в панели: слот `telegram` один и занят @ruusaadminbot; для @beautyvibeshopbot нужен отдельный слот в бэкенде.
4. Хостинг воркера `RUUSA-ADMIN-V0/bot_hub` — без него команды бота не отвечают, работает только Mini App.
