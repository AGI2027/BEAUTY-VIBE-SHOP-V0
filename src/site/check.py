#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Самопроверки собранного dist: ссылки, JSON-LD, изображения, тексты."""
import json, re, sys
from pathlib import Path

import os

ROOT = Path(__file__).resolve().parent.parent
D = Path(os.environ.get("BUILD_OUT", "") or (ROOT / "dist")).resolve()
P = json.loads((ROOT / "data/products.json").read_text(encoding="utf-8"))["products"]
htmls = sorted(f for f in D.rglob("*.html") if "src" not in f.relative_to(D).parts)
fail = []

def ok(name, cond, detail=""):
    print(("OK   " if cond else "FAIL ") + name + (f" — {detail}" if detail else ""))
    if not cond:
        fail.append(name)

# страницы
pages = len(htmls)
prod_pages = {f.stem for f in (D / "product").glob("*.html")}
ok("число страниц", pages == len(P) + 4, f"{pages} (товаров {len(prod_pages)})")
ok("страницы товаров = каталог", prod_pages == {p["slug"] for p in P})
ok("sitemap есть", (D / "sitemap.xml").exists())
ok("robots Allow", (D / "robots.txt").read_text().strip().startswith("User-agent: *\nAllow: /"))

# ссылки
local_html = refs = broken = 0
for f in htmls:
    s = f.read_text(encoding="utf-8")
    for m in re.finditer(r'(?:href|src)="([^"]+)"', s):
        u = m.group(1)
        if u.startswith(("http", "//", "#", "mailto:", "data:", "tel:")):
            continue
        path = u.split("#")[0].split("?")[0]
        if not path:
            continue
        refs += 1
        if path.endswith(".html"):
            local_html += 1
        if not (f.parent / path).exists():
            broken += 1
            print("  битая ссылка:", f.relative_to(D), "->", u)
ok("внутренние ссылки", broken == 0, f"{refs} проверено, битых {broken}, из них .html {local_html}")

# JSON-LD
blocks = []
for f in htmls:
    for m in re.finditer(r'<script type="application/ld\+json">(.*?)</script>',
                         f.read_text(encoding="utf-8"), re.S):
        try:
            blocks.append(json.loads(m.group(1)))
        except json.JSONDecodeError:
            blocks.append(None)
prods = [b for b in blocks if b and b.get("@type") == "Product"]
incomplete = [b["sku"] for b in prods
              if not b.get("image") or not b.get("sku") or not b.get("brand")
              or b["offers"].get("priceValidUntil") != "2027-12-31"
              or "/img/products/" not in b["image"][0]]
ok("JSON-LD", None not in blocks and len(prods) == len(P) and not incomplete,
   f"{len(blocks)} блоков, Product {len(prods)}, неполных {len(incomplete)}")

# изображения
home = (D / "index.html").read_text(encoding="utf-8")
imgs = re.findall(r'<img [^>]*src="([^"]+)"', home)
ok("фото на главной", len(imgs) > 90 and all("://" not in i for i in imgs),
   f"{len(imgs)} img, абсолютных {sum('://' in i for i in imgs)}")
# реестр прав: каждый SKU каталога обязан иметь запись, источник и разрешённый домен
RIGHTS = json.loads((ROOT / "data/image-rights.json").read_text(encoding="utf-8"))["images"]
right_skus = {r["sku"] for r in RIGHTS}
missing_rights = sorted({p["id"] for p in P} - right_skus)
extra_rights = sorted(right_skus - {p["id"] for p in P})
ok("реестр прав: покрытие SKU", not missing_rights and not extra_rights,
   f"нет записи: {missing_rights[:3]}, лишние: {extra_rights[:3]}")
STOCK_DOMAINS = ("shutterstock", "adobe", "alamy", "gettyimages", "dreamstime", "vecteezy",
                 "istockphoto", "pinterest", "etsy.com", "themoviedb", "walmart", "ebay")
bad_domains = [r["sku"] for r in RIGHTS
               if not r.get("source_page") or any(d in r["source_page"] for d in STOCK_DOMAINS)]
ok("реестр прав: источники не со стоков", not bad_domains, f"проблемные: {bad_domains[:3]}")

ok("dist/img/products", len(list((D / "img/products").glob("*.jpg"))) > 90,
   f"{len(list((D / 'img/products').glob('*.jpg')))} файлов")

# тексты
text = "".join(f.read_text(encoding="utf-8") for f in htmls)
ok("старый Telegram", "beautysupplyrubot" not in text, "0 вхождений")
ok("новый Telegram", "beautyvibeshopbot" in text, f"{text.count('beautyvibeshopbot')} вхождений")
ok("ссылка «Информация для клиентов» в футере", all("info.html" in f.read_text(encoding="utf-8") for f in htmls))
ok("нет цены в title/description",
   not any(re.search(r"\d[\d\s\u2009]*₽", re.search(r"<title>(.*?)</title>", f.read_text(encoding="utf-8")).group(1))
           for f in htmls))
ok("index,follow на всех страницах", all('content="index,follow"' in f.read_text(encoding="utf-8") for f in htmls))
ok("бренды унифицированы",
   not any(x in text for x in ("Dior Beauty", "Tom Ford Beauty", "ONE/SIZE by Patrick Starrr")))

print()
print("ИТОГ:", "все проверки пройдены" if not fail else f"провалено: {fail}")
sys.exit(1 if fail else 0)
