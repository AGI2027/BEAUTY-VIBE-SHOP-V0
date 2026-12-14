#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Собирает data/products.json из seed.py и калькулятора цен RUUSA.SHOP."""
import json, re, sys, importlib.util, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "data"))
from seed import P  # noqa

# Калькулятор цен: PRICING_PATH → локальная копия в tools/ → соседний репозиторий RUUSA.SHOP.
# Локальная копия лежит в репозитории, поэтому сборка воспроизводится и без RUUSA.SHOP.
import os
CANDIDATES = [Path(os.environ["PRICING_PATH"])] if os.environ.get("PRICING_PATH") else []
CANDIDATES += [ROOT / "tools/pricing.py", ROOT.parents[1] / "RUUSA.SHOP/tools/pricing.py"]
PRICING = next((c for c in CANDIDATES if c.exists()), None)
if PRICING is None:
    raise SystemExit("не найден pricing.py: задайте PRICING_PATH или положите файл в tools/pricing.py")
spec = importlib.util.spec_from_file_location("pricing", PRICING)
pricing = importlib.util.module_from_spec(spec); spec.loader.exec_module(pricing)
FX = 83.3782

DROP = {
 ("Sephora Collection","Cream Lip Stain"),
 ("Sephora Collection","12H Colorful Retractable Eyeliner"),
 ("Sephora Collection","No-Rinse Brush Cleaner Spray"),
 ("Tower 28 Beauty","Baby Blender Brush for Concealer"),
 ("MAKEUP BY MARIO","F4 Foundation Brush"),
 ("Caudalie","Vinoperfect Brightening Dark Spot Serum"),
 ("Kiehl's","Creamy Eye Treatment with Avocado"),
 ("Aestura","Atobarrier365 Cream"),
 ("KAYALI","Vanilla 28 Eau de Parfum"),
 ("Sol de Janeiro","Cheirosa 62 Perfume Mist"),
 ("Sol de Janeiro","Brazilian Bum Bum Cream"),
 ("GISOU","Honey Infused Hair Oil"),
 ("GISOU","Mini Gloss Duo"),
 ("Redken","Extreme Length Biotin Shampoo"),
 ("Naturium","The Glow Getter Multi-Oil Body Scrub"),
 ("Saltair","Driftwood Multi-Lipid Body Butter"),
 ("Salt & Stone","Santal & Vetiver Deodorant"),
}

TRANSLIT = {
 "œ":"oe","æ":"ae","ø":"o","ß":"ss","đ":"d","ł":"l","’":"",
 "а":"a","б":"b","в":"v","г":"g","д":"d","е":"e","ё":"e","ж":"zh","з":"z","и":"i","й":"y",
 "к":"k","л":"l","м":"m","н":"n","о":"o","п":"p","р":"r","с":"s","т":"t","у":"u","ф":"f",
 "х":"h","ц":"c","ч":"ch","ш":"sh","щ":"sch","ъ":"","ы":"y","ь":"","э":"e","ю":"yu","я":"ya",
 " ":"-","'":"","’":"","&":"and","/":"-",",":"",".":"",
}
def slugify(brand, title):
    s = brand.lower() + " " + title.lower()
    s = "".join(TRANSLIT.get(ch, ch) for ch in s)
    # латинская диакритика: é -> e, ü -> u, ç -> c
    s = unicodedata.normalize("NFKD", s)
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = re.sub(r"[^a-z0-9-]+", "-", s)
    return re.sub(r"-+", "-", s).strip("-")[:90]

rows, seen = [], set()
for brand, title, cat, sub, usd, grams, volume, why, src, conf in P:
    if (brand, title) in DROP:
        continue
    slug = slugify(brand, title)
    assert slug not in seen, slug
    seen.add(slug)
    kg = grams / 1000
    q = pricing.quote(float(usd), kg, FX)
    rows.append(dict(
        id=slug, slug=slug, brand=brand, title=title,
        category=cat, subcategory=sub, volume=volume,
        price_usd=usd, price_confidence=conf, price_rub=q["total_rub"],
        prepayment_rub=q["prepayment_rub"], weight_g=grams,
        weight_share_pct=round(kg / 20 * 100, 2),
        breakdown=q["breakdown_rub"],
        popularity_evidence=why, evidence_url=src,
        status="preorder", city="Москва",
        title_en=None,
    ))

rows.sort(key=lambda r: (r["category"], -r["price_usd"]))
for r in rows:
    r["title_en"] = r["title"]

meta = dict(
    store="Beauty Vibe", domain="beauty-vibe.shop", currency="RUB",
    fx_cbr=FX, fx_checked_at="2026-12-04",
    pricing_model="RUUSA.SHOP tools/pricing.py: сервис 20% (мин 1500), курьер 2500 ₽/кг, надбавка к курсу 4%, налог США 6.625%, резерв 3%, эквайринг 2.5%, упаковка 150 ₽",
    catalog_type="демонстрационный",
    source_note="Демо-каталог: 100 позиций, отобранных по данным бестселлеров Sephora (октябрь–декабрь 2026). Не является офертой. Цены в США помечены как list (со страницы-источника) или estimate (ориентир, требует проверки перед выкупом).",
    products_count=len(rows),
    updated_at="2026-12-04",
)
out = ROOT / "data/products.json"
out.write_text(json.dumps({"meta": meta, "products": rows}, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"{len(rows)} products; list={sum(r['price_confidence']=='list' for r in rows)} estimate={sum(r['price_confidence']=='estimate' for r in rows)}")
print("price range", min(r['price_rub'] for r in rows), max(r['price_rub'] for r in rows))
print("total weight kg", round(sum(r['weight_g'] for r in rows)/1000,1))
