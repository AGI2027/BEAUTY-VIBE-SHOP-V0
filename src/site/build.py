#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Статический каталог beauty-vibe: 100 позиций, предзаказ из США.

Единый код для двух адресов:
    python3 src/site/build.py                      # вывод в dist/, canonical beauty-vibe.shop
    BUILD_OUT=. SITE_URL=https://beautyvibe.pplx.app python3 src/site/build.py
    BUILD_OUT=. SITE_URL=https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0 python3 src/site/build.py
Ссылки внутри страниц относительные, поэтому один и тот же набор файлов работает
и с корня домена, и из подпапки GitHub Pages.
"""
import html, json, os, re, shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = Path(os.environ.get("BUILD_OUT", "") or (ROOT / "dist")).resolve()
DIST = OUT
DATA = json.loads((ROOT / "data/products.json").read_text(encoding="utf-8"))
P = DATA["products"]; M = DATA["meta"]
E = lambda s: html.escape(str(s), quote=True)
SITE = os.environ.get("SITE_URL", "https://beauty-vibe.shop").rstrip("/")
TG = "https://t.me/beautyvibeshopbot"

# ---------- конфиг ----------
PUBLIC = True             # индексация открыта: robots Allow, sitemap генерируется
TRIP_KG = 20              # полезная нагрузка одного рейса, кг
TRIP_RESERVE_KG = 3       # резерв на упаковку и задержки, кг
PRIORITY_KG = 2           # приоритет по габаритам, кг (не жёсткий лимит)
PRIORITY_CM = 50          # приоритет по габаритам, см по каждой стороне

LIMIT_PRIORITY = (f"приоритет — компактные позиции до {PRIORITY_KG}\u2009кг и {PRIORITY_CM}\u2009см "
                  f"по каждой стороне")
LIMIT_ACTUAL = f"фактическое ограничение — место в чемодоне, до {TRIP_KG}\u2009кг за рейс"

CATS = ["Уход за кожей", "Макияж", "Парфюмерия", "Волосы", "Тело", "Инструменты"]
CAT_ICON = {"Уход за кожей": "◍", "Макияж": "◐", "Парфюмерия": "◇", "Волосы": "∿", "Тело": "◌", "Инструменты": "⌗"}
CAT_SLUG = {"Уход за кожей": "uhod", "Макияж": "makiyazh", "Парфюмерия": "parfyumeriya",
            "Волосы": "volosy", "Тело": "telo", "Инструменты": "instrumenty"}
TOTAL_KG = sum(p["weight_g"] for p in P) / 1000
CHEAP = min(P, key=lambda p: p["price_rub"])
COUNT = len(P)

IMG = ROOT / "site/static/img/products"
# изображения, которые не являются фото товара (логотип/портрет) — показываем плейсхолдер
BAD_IMG = set()  # 04.12.2026: фото пересобраны из поиска изображений, все 100 файлов товарные
RIGHTS = json.loads((ROOT / "data/image-rights.json").read_text(encoding="utf-8"))
RIGHTS_BY_SKU = {r["sku"]: r for r in RIGHTS["images"]}

def rub(n): return f"{n:,}".replace(",", "\u2009") + "\u00a0₽"

def kg(x): return f"{x:.1f}".replace(".", ",")

def has_photo(p):
    return p["id"] not in BAD_IMG and (IMG / f"{p['id']}.jpg").exists()

def monogram(brand):
    words = [w for w in re.split(r"[\s/&]+", brand) if w]
    if len(words) == 1:
        return words[0][:3].upper()
    return "".join(w[0] for w in words[:2]).upper()

def media(p, base="", eager=False):
    """Фото товара или аккуратная плашка с монограммой бренда."""
    if has_photo(p):
        alt = E(f"{p['brand']} {p['title']}")
        src = E(f"{base}img/products/{p['id']}.jpg")
        load = 'loading="eager"' if eager else 'loading="lazy"'
        return (f'<img src="{src}" alt="{alt}" width="600" height="600" '
                f'{load} decoding="async">')
    return (f'<span class="tile-ph"><span class="tile-brand">{E(monogram(p["brand"]))}</span>'
            f'<span class="tile-ph-note">фото уточняется</span></span>')

def card(p, base=""):
    conf = "по источнику" if p["price_confidence"] == "list" else "ориентир"
    return f"""<a class="card" href="{base}product/{E(p['slug'])}.html"
   data-cat="{E(p['category'])}" data-brand="{E(p['brand'].lower())}"
   data-title="{E((p['brand']+' '+p['title']).lower())}" data-price="{p['price_rub']}" data-weight="{p['weight_g']}">
  <div class="tile tile-{CAT_SLUG[p['category']]}">{media(p, base)}</div>
  <div class="card-body">
    <p class="card-brand">{E(p['brand'])}</p>
    <h3 class="card-title">{E(p['title'])}</h3>
    <p class="card-meta">{E(p['subcategory'])} · {E(p['volume'])}</p>
    <div class="card-foot"><span class="price">{rub(p['price_rub'])}</span>
      <span class="usd">${p['price_usd']:g} в США</span></div>
    <p class="card-fine"><span class="dot dot-{p['price_confidence']}"></span>{conf} · {p['weight_g']}\u2009г</p>
  </div>
</a>"""

def page(title, body, desc, path, cls="", base=""):
    robots = "index,follow" if PUBLIC else "noindex"
    return f"""<!doctype html><html lang="ru"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">
<meta name="robots" content="{robots}"><link rel="canonical" href="{SITE}{path}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300;9..144,500;9..144,700&family=Manrope:wght@300;400;600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{base}assets/site.css"><script defer src="{base}assets/app.js"></script></head>
<body class="{cls}">{body}</body></html>"""

def header(base=""):
    return f"""<header class="hdr"><div class="wrap hdr-in">
<a class="logo" href="{base}index.html"><span class="mark" aria-hidden="true">R</span>RUUSA <em>beautyvibe</em></a>
<nav class="nav"><a href="{base}index.html#catalog">Каталог</a><a href="{base}method.html">Как считаем</a><a href="{base}info.html">Информация для клиентов</a></nav>
<a class="btn btn-sm" href="{TG}">Telegram</a></div></header>"""

def footer(base=""):
    sitemap = "" if not PUBLIC else f'<a href="{base}sitemap.xml">Карта сайта</a>'
    return f"""<footer class="ftr"><div class="wrap ftr-in">
<div><p class="logo logo-sm"><span class="mark" aria-hidden="true">R</span>RUUSA <em>beautyvibe</em></p>
<p class="ftr-note">Направление RUUSA: каталог косметики и парфюмерии с доставкой из США. Все подробности — у менеджера.</p>
<p class="ftr-disclaimer">Изображения принадлежат правообладателям и используются в справочных целях.</p></div>
<div class="ftr-links"><a href="{base}info.html">Информация для клиентов</a>
<a href="{base}method.html">Методология и источники</a>{sitemap}
<a href="https://ruusa.shop">ruusa.shop — основной проект</a></div></div>
<p class="wrap ftr-legal">© 2026 RUUSA beautyvibe · данные каталога обновлены {M['updated_at']}</p></footer>"""

# ---------- главная ----------
chips = "".join(f'<button class="chip" data-cat="{E(c)}">{CAT_ICON[c]} {E(c)}</button>' for c in CATS)
cards = "\n".join(card(p) for p in P)
box_examples = "".join(
    f'<li><span>{E(p["brand"])} {E(p["title"])}</span><b>{p["weight_g"]}\u2009г</b></li>'
    for p in sorted(P, key=lambda p: -p["weight_g"])[:5])

home = f"""
<section class="hero"><div class="wrap hero-in">
<div class="hero-copy">
<p class="eyebrow">RUUSA beautyvibe · косметика и парфюмерия из США</p>
<h1>{COUNT} позиций, которые Sephora раскупает первыми</h1>
<p class="lead">Подборка бестселлеров по данным Sephora за октябрь–декабрь 2026. Каждая позиция —
с ценой «под ключ» и прозрачным расчётом. Привезём из США и передадим в Москве.</p>
<div class="hero-cta"><a class="btn" href="#request">Оставить заявку</a>
<a class="btn btn-ghost" href="{TG}">Написать менеджеру</a></div>
</div>
<div class="hero-stats">
<div class="stat"><b>{COUNT}</b><span>позиций в каталоге</span></div>
<div class="stat"><b>{kg(TOTAL_KG)}\u2009кг</b><span>весит весь каталог целиком</span></div>
<div class="stat"><b>{TRIP_KG}\u2009кг</b><span>полезная нагрузка рейса</span></div>
<div class="stat"><b>4</b><span>рейса Москва ↔ США в месяц</span></div>
</div>
</div></section>

<section class="band"><div class="wrap band-in">
<p>Весь каталог из {COUNT} позиций весит {kg(TOTAL_KG)}\u2009кг — это меньше одного чемодана.
Собираем заказы каждую неделю и привозим в Москву.</p></div></section>

<section id="request" class="request"><div class="wrap request-in">
<div class="request-copy">
<p class="eyebrow">заявка</p>
<h2>Оставьте заявку</h2>
<p class="lead">Четыре поля — и менеджер вернётся с расчётом. Можно приложить ссылку на товар
из любого магазина США: подберём объём и посчитаем цену «под ключ».</p>
<p class="request-note">Заявка открывается в Telegram: так переписка и детали заказа остаются в одном месте.
Отвечаем в рабочее время.</p>
</div>
<form class="request-form" id="request-form" data-tg="{TG}" novalidate>
<label class="field"><span>Как к вам обращаться</span>
<input id="f-name" name="name" type="text" autocomplete="name" placeholder="Имя" required maxlength="60"></label>
<label class="field"><span>Telegram или телефон</span>
<input id="f-contact" name="contact" type="text" autocomplete="tel" placeholder="@username или +7…" required maxlength="60"></label>
<label class="field"><span>Ссылка на товар <small>необязательно</small></span>
<input id="f-link" name="link" type="url" inputmode="url" placeholder="https://…" maxlength="300"></label>
<label class="field"><span>Комментарий <small>необязательно</small></span>
<input id="f-note" name="note" type="text" placeholder="Объём, оттенок, количество" maxlength="200"></label>
<label class="consent"><input id="f-consent" type="checkbox" required>
<span>Согласен на обработку персональных данных для ответа на заявку.</span></label>
<p class="form-ok" id="form-ok" hidden>Открываем Telegram — отправьте заявку в чате с менеджером.</p>
<p class="form-err" id="form-err" hidden>Заполните имя, контакт и согласие — остальное по желанию.</p>
<button class="btn btn-wide" type="submit">Оставить заявку</button>
<p class="form-fine">Все подробности уточняйте у менеджера.</p>
</form>
</div></section>

<section id="catalog" class="catalog"><div class="wrap">
<div class="sec-head"><h2>Каталог</h2>
<p>Цена указана за доставку «под ключ» в Москву: товар, налог США, перевозка, упаковка и сервис.
Предоплата — половина суммы.</p></div>
<div class="controls">
<div class="chips"><button class="chip chip-on" data-cat="">Все</button>{chips}</div>
<input id="q" class="search" type="search" placeholder="Поиск по бренду или названию" aria-label="Поиск">
<select id="sort" class="sort" aria-label="Сортировка">
<option value="pop">По популярности</option><option value="asc">Цена: сначала дешёвые</option>
<option value="desc">Цена: сначала дорогие</option><option value="light">Сначала лёгкие</option></select>
</div>
<p id="count" class="count"></p>
<div class="grid" id="grid">{cards}</div>
<p id="empty" class="empty" hidden>Ничего не нашлось. Сбросьте фильтр или напишите оператору — привезём под заказ.</p>
</div></section>

<section class="split"><div class="wrap split-in">
<div><h2>Как считается цена</h2>
<p class="split-lead">Одна формула на все позиции, без «уточним позже». Расчёт воспроизводится
калькулятором проекта RUUSA.SHOP и меняется только вместе с курсом ЦБ.</p>
<table class="tbl"><tr><th>Компонент</th><th>Значение</th></tr>
<tr><td>Курс ЦБ РФ</td><td>{M['fx_cbr']} ₽ + надбавка 4%</td></tr>
<tr><td>Налог США</td><td>6,625%</td></tr>
<tr><td>Курьер</td><td>2 500 ₽ за кг</td></tr>
<tr><td>Упаковка</td><td>150 ₽</td></tr>
<tr><td>Сервис</td><td>20%, минимум 1 500 ₽</td></tr>
<tr><td>Резерв на риск</td><td>3%</td></tr>
<tr><td>Эквайринг</td><td>2,5%</td></tr></table>
<p class="split-fine">Самая доступная позиция каталога — {E(CHEAP['brand'])} {E(CHEAP['title'])} за {rub(CHEAP['price_rub'])}.</p></div>
<div class="box"><h3>Что везём в этот раз</h3>
<p class="box-lead">Пять самых тяжёлых позиций каталога — они занимают основную часть чемодана по весу.</p>
<ul class="box-list">{box_examples}</ul>
<div class="bar"><span style="width:{min(100, TOTAL_KG/TRIP_KG*100):.0f}%"></span></div>
<p class="box-fine">{kg(TOTAL_KG)}\u2009кг из {TRIP_KG}\u2009кг полезной нагрузки одного рейса.
Резерв {TRIP_RESERVE_KG}\u2009кг не расходуется: упаковка и запас на задержки.</p></div>
</div></section>

<section id="order" class="order"><div class="wrap">
<h2>Предзаказ: три шага</h2>
<div class="steps">
<div class="step"><b>01</b><h3>Ссылка на товар</h3><p>Присылаете адрес страницы в магазине США. Название, вес и категорию подставим сами.</p></div>
<div class="step"><b>02</b><h3>Город и контакт</h3><p>Менеджер проверяет наличие, вес с упаковкой и габариты: {LIMIT_PRIORITY}, {LIMIT_ACTUAL}.</p></div>
<div class="step"><b>03</b><h3>Расчёт и предоплата</h3><p>Фиксируем цену по формуле, берём 50% и выкупаем товар. Фото упаковки — до оплаты.</p></div>
</div>
<div class="order-cta"><a class="btn" href="{TG}">Оформить в Telegram</a>
<p>Отвечаем в рабочее время. Заявка получает номер вида R261204-001 и ссылку на отслеживание статуса.</p></div>
</div></section>

<section class="why"><div class="wrap">
<h2>Почему с нами удобно</h2>
<div class="why-cols">
<div class="why-item"><span class="why-n">01</span><h3>Подбор по спросу</h3>
<p>{COUNT} позиций, которые чаще всего покупают в США: макияж, уход, парфюмерия, волосы и тело.</p></div>
<div class="why-item"><span class="why-n">02</span><h3>Прозрачная цена</h3>
<p>Одна формула для всего каталога: видно, из чего складывается сумма «под ключ» в Москву.</p></div>
<div class="why-item"><span class="why-n">03</span><h3>Личный менеджер</h3>
<p>Отвечает в Telegram, проверяет наличие и вес, подтверждает итоговую сумму до оплаты.</p></div>
</div></div></section>
"""

index = page(f"beauty-vibe.shop — {COUNT} бестселлеров Sephora под предзаказ",
             header() + home + footer(),
             f"Демо-каталог beauty-vibe.shop: {COUNT} самых востребованных позиций Sephora под предзаказ из США. Цена под ключ, доставка чемоданом раз в неделю.",
             "/")

# ---------- страницы товаров ----------
product_pages = {}
for p in P:
    b = p["breakdown"]
    ld = {"@context": "https://schema.org", "@type": "Product",
          "name": f"{p['brand']} {p['title']}",
          "image": [f"{SITE}/img/products/{p['id']}.jpg"],
          "sku": p["id"],
          "brand": {"@type": "Brand", "name": p["brand"]},
          "category": p["category"], "description": f"{p['title']} — {p['subcategory']}, {p['volume']}. Предзаказ из США.",
          "offers": {"@type": "Offer", "priceCurrency": "RUB", "price": p["price_rub"],
                     "priceValidUntil": "2027-12-31",
                     "availability": "https://schema.org/PreOrder", "url": f"{SITE}/product/{p['slug']}.html"}}
    pdp_note = ('<p class="pdp-tile-note">Фото товара — справочное изображение бренда</p>'
                if has_photo(p) else "")
    others = [x for x in P if x["category"] == p["category"] and x["slug"] != p["slug"]][:4]
    rel = "".join(card(x, "../") for x in others)
    body = f"""{header("../")}
<main class="wrap pdp">
<nav class="crumbs"><a href="../index.html">Каталог</a> <span>/</span> <a href="../index.html#catalog">{E(p['category'])}</a> <span>/</span> <span>{E(p['brand'])}</span></nav>
<div class="pdp-top">
<div class="pdp-tile tile-{CAT_SLUG[p['category']]}">{media(p, "../", eager=True)}{pdp_note}</div>
<div class="pdp-info">
<p class="eyebrow">{E(p['category'])} · {E(p['subcategory'])}</p>
<h1>{E(p['brand'])} <span>{E(p['title'])}</span></h1>
<p class="pdp-meta">Объём: {E(p['volume'])} · Вес с упаковкой: {p['weight_g']}\u2009г · {p['weight_share_pct']}% полезного веса рейса</p>
<div class="pdp-price"><b>{rub(p['price_rub'])}</b><span>предоплата {rub(p['prepayment_rub'])}</span></div>
<p class="pdp-usd">В магазине США: ${p['price_usd']:g} · статус цены: {"подтверждена страницей-источником" if p['price_confidence']=="list" else "ориентир, требует проверки"}</p>
<a class="btn" href="{TG}">Оформить предзаказ</a>
<p class="pdp-fine">Цена «под ключ» в Москву. Все подробности уточняйте у менеджера.</p>
</div></div>

<h2 class="pdp-h2">Из чего складывается цена</h2>
<table class="tbl tbl-wide">
<tr><th>Статья</th><th>Сумма</th></tr>
<tr><td>Товар с налогом США и доставкой по США</td><td>{rub(b['goods_with_us_tax_and_shipping'])}</td></tr>
<tr><td>Курьер ({p['weight_g']}\u2009г × 2 500 ₽/кг, минимум 0,3 кг)</td><td>{rub(b['courier'])}</td></tr>
<tr><td>Упаковка</td><td>{rub(b['packaging'])}</td></tr>
<tr><td>Сервис 20% (минимум 1 500 ₽)</td><td>{rub(b['service_fee'])}</td></tr>
<tr><td>Резерв на риск 3%</td><td>{rub(b['risk_reserve'])}</td></tr>
<tr><td>Эквайринг 2,5%</td><td>{rub(b['payment_fee'])}</td></tr>
<tr class="tbl-total"><td>Итого</td><td>{rub(p['price_rub'])}</td></tr></table>
<p class="split-fine">Курс ЦБ на {M['fx_checked_at']}: {M['fx_cbr']} ₽ за доллар плюс надбавка 4%.
Расчёт воспроизводится калькулятором <code>tools/pricing.py</code> проекта RUUSA.SHOP.</p>

<h2 class="pdp-h2">Почему позиция в каталоге</h2>
<p class="pdp-why">{E(p['popularity_evidence'])}. Источник: <a href="{E(p['evidence_url'])}" rel="nofollow noopener" target="_blank">страница-источник</a>.
Отбор не является рейтингом продаж beauty-vibe.shop: это внешние данные о спросе в США.</p>

<h2 class="pdp-h2">Похожие позиции</h2>
<div class="grid grid-4">{rel}</div>
</main>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
{footer("../")}"""
    product_pages[p["slug"]] = page(
        f"{p['brand']} {p['title']} — предзаказ из США", body,
        f"{p['title']} от {p['brand']}: предзаказ из США, цена под ключ и состав расчёта. Демо-каталог beauty-vibe.shop.",
        f"/product/{p['slug']}.html", "pdp-page", base="../")

# ---------- методология ----------
src_rows = "".join(
    f'<tr><td><a href="{E(u)}" rel="nofollow noopener" target="_blank">{E(n)}</a></td><td>{E(d)}</td></tr>'
    for n, u, d in [
        ("Return on Beauty — бестселлеры макияжа Sephora, октябрь 2026", "https://www.returnonbeauty.com/reports/sephora-makeup-bestsellers-2026-10", "данные о продажах, топ-13 позиций макияжа"),
        ("Return on Beauty — бестселлеры ухода, октябрь 2026", "https://www.returnonbeauty.com/reports/sephora-skincare-bestsellers-2026-10", "топ ухода, включая rhode и Biodance"),
        ("Return on Beauty — бестселлеры парфюмерии, октябрь 2026", "https://www.returnonbeauty.com/reports/sephora-fragrance-bestsellers-2026-10", "топ ароматов с ценами"),
        ("NewBeauty — товары с 1 млн+ лайков на Sephora.com", "https://www.newbeauty.com/view/sephora-most-liked-beauty-products", "долгосрочная популярность"),
        ("WWD — топ-10 онлайн-продаж Sephora", "https://wwd.com/beauty-industry-news/beauty-features/sephora-top-beauty-products-summer-fridays-1238456192/", "данные о выручке онлайн"),
        ("Allure Best of Beauty 2026 — база и макияж", "https://www.allure.com/story/best-of-beauty-2026-base-makeup-product-winners", "премия, 2026 год"),
        ("Allure Best of Beauty 2026 — уход за кожей", "https://www.allure.com/story/best-of-beauty-2026-skin-care-product-winners", "премия, 2026 год"),
        ("Allure Best of Beauty 2026 — парфюмерия", "https://www.allure.com/story/best-of-beauty-2026-fragrance-winners", "премия, 2026 год"),
        ("Sephora Australia — бестселлеры", "https://www.sephora.com.au/bestsellers", "живой рейтинг магазина"),
        ("Sephora UK — бестселлеры", "https://www.sephora.co.uk/bestsellers", "живой рейтинг магазина"),
        ("Sephora Middle East — бестселлеры", "https://www.sephora.me/ae-en/shop/bestsellers/bestsellers", "живой рейтинг магазина"),
    ])
method = f"""{header()}
<main class="wrap doc">
<h1>Как собран этот каталог</h1>
<p class="lead">Демо-каталог на {COUNT} позиций заменяет прежний ассортимент, собранный из объявлений Авито.
Источник отбора — внешние данные о спросе в США, а не внутренняя статистика: у beauty-vibe.shop
продаж ещё не было.</p>

<h2>Три фильтра отбора</h2>
<ol class="doc-list">
<li><b>Спрос.</b> Позиция встречается минимум в одном независимом рейтинге бестселлеров Sephora
или в списке победителей Allure Best of Beauty 2026.</li>
<li><b>Габарит.</b> {LIMIT_PRIORITY[0].upper() + LIMIT_PRIORITY[1:]}. Жёсткого лимита нет:
{LIMIT_ACTUAL}.</li>
<li><b>Формат.</b> Приоритет отдан компактным и лёгким: бальзамы, тинты, пудры, сыворотки, мини-форматы.
Парфюмерия ограничена объёмом 50–125 мл.</li>
</ol>

<h2>Честность цен</h2>
<p>У каждой позиции есть пометка статуса цены: <b>по источнику</b> — цена взята со страницы-источника
в декабре 2026; <b>ориентир</b> — цена известна приблизительно и проверяется перед выкупом.
В каталоге {sum(p['price_confidence']=='list' for p in P)} позиций с подтверждённой ценой
и {sum(p['price_confidence']=='estimate' for p in P)} с ориентировочной.</p>
<p>Рублёвая цена не «наценка магазина», а расчёт по формуле проекта: товар с налогом США,
перевозка, упаковка, сервис, резерв на риск и эквайринг. Формула применяется одинаково ко всем
позициям, поэтому её можно проверить на любой.</p>

<h2>Как проверяются данные</h2>
<p>Отбор построен на независимых публикациях о бестселлерах Sephora и на живых рейтингах
региональных витрин. У каждой позиции указан источник — его можно открыть и сверить.</p>

<h2>Источники</h2>
<table class="tbl tbl-wide"><tr><th>Источник</th><th>Что даёт</th></tr>{src_rows}</table>

<h2>Что это даёт</h2>
<ul class="doc-list">
<li>Понятный набор: {COUNT} позиций, у каждой — бренд, объём и вес с упаковкой.</li>
<li>Прозрачная цена: одна формула для всех, расчёт виден на странице каждой позиции.</li>
<li>Источник у каждой строки: данные о спросе можно проверить самостоятельно.</li>
</ul>
<p>Все подробности по заказу уточняйте у менеджера в Telegram.</p>
<p><a class="btn btn-ghost" href="index.html">Вернуться в каталог</a></p>
</main>{footer()}"""

# ---------- информация для клиентов ----------
info_body = f"""{header()}
<main class="wrap doc">
<h1>Информация для клиентов</h1>
<p class="lead">Коротко о том, как устроен заказ: что делаем мы, что подтверждает менеджер
и где посмотреть детали.</p>

<h2>Как оформить заказ</h2>
<ol class="doc-list">
<li>Выбираете позицию в каталоге или присылаете ссылку на товар из магазина США.</li>
<li>Менеджер подтверждает наличие, объём и вес с упаковкой.</li>
<li>Получаете итоговую сумму «под ключ» и подтверждаете заказ.</li>
<li>Собираем посылку и передаём её в Москве удобным способом.</li>
</ol>

<h2>Что входит в цену</h2>
<p>Цена на странице позиции — это расчёт «под ключ»: товар с налогом США, перевозка, упаковка
и сервис. Одна формула применяется ко всему каталогу, поэтому расчёт можно проверить
на любой позиции. Подробности формулы и источников данных — в разделе
<a href="method.html">«Как считаем»</a>.</p>

<h2>Доставка и оплата</h2>
<p>Отправляем по России и передаём заказы в Москве. Способы оплаты, сроки и варианты доставки
зависят от позиции и города — их подтверждает менеджер при заявке.</p>

<h2>Персональные данные</h2>
<p>Данные из формы заявки используются только для ответа на обращение. Заявка открывается
в Telegram, поэтому переписка и детали заказа остаются в одном месте.</p>

<h2>Связаться</h2>
<p>Все подробности уточняйте у менеджера — отвечаем в рабочее время.</p>
<p><a class="btn" href="{TG}">Написать менеджеру</a>
<a class="btn btn-ghost" href="index.html#request">Оставить заявку</a></p>
</main>{footer()}"""

notfound = page("Страница не найдена", f"""{header()}<main class="wrap doc">
<h1>404</h1><p class="lead">Такой страницы нет. Каталог живёт на главной.</p>
<p><a class="btn" href="index.html">К каталогу</a></p></main>{footer()}""", "Страница не найдена", "/404.html")

# ---------- сборка ----------
DIST.mkdir(parents=True, exist_ok=True)

(DIST / "index.html").write_text(index, encoding="utf-8")
(DIST / "product").mkdir(exist_ok=True)
for slug, html_text in product_pages.items():
    (DIST / "product" / f"{slug}.html").write_text(html_text, encoding="utf-8")
(DIST / "method.html").write_text(page("Методология демо-каталога — beauty-vibe.shop", method,
    f"Как отобраны {COUNT} позиций, откуда данные о спросе и как считается цена.", "/method.html", "doc-page"), encoding="utf-8")
(DIST / "info.html").write_text(page("Информация для клиентов — beauty-vibe",
    info_body, "Как оформить заказ, что входит в цену и как связаться с менеджером.",
    "/info.html", "doc-page"), encoding="utf-8")
(DIST / "404.html").write_text(notfound, encoding="utf-8")

(DIST / "robots.txt").write_text(
    ("User-agent: *\nAllow: /\n" if PUBLIC else "User-agent: *\nDisallow: /\n"), encoding="utf-8")
if PUBLIC:
    urls = ["/", "/method.html", "/info.html"] + [f"/product/{p['slug']}.html" for p in P]
    (DIST / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "\n".join(f"  <url><loc>{SITE}{u}</loc><lastmod>2026-12-04</lastmod></url>" for u in urls)
        + "\n</urlset>\n", encoding="utf-8")

(DIST / "assets").mkdir(exist_ok=True)
shutil.copy(ROOT / "site/static/site.css", DIST / "assets/site.css")
shutil.copy(ROOT / "site/static/app.js", DIST / "assets/app.js")
shutil.copytree(IMG, DIST / "img/products", dirs_exist_ok=True)
print("pages:", len(product_pages) + 3, "| products:", COUNT,
      "| photos:", sum(has_photo(p) for p in P), "| total weight kg:", round(TOTAL_KG, 1))
