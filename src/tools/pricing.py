#!/usr/bin/env python3
"""Калькулятор цены заказа из США «под ключ» в рублях.

    python3 tools/pricing.py --usd 120 --weight 0.9
    python3 tools/pricing.py --usd 120 --weight 0.9 --fx 92.5 --duty-pct 10 --json

Курс: если --fx не задан, берётся курс ЦБ РФ (cbr-xml-daily.ru) + надбавка из business.json.
--duty-pct — дополнительные платежи в % от стоимости товара, если применимо (по умолчанию 0).
Все параметры по умолчанию — в data/config/business.json → pricing.
"""
from __future__ import annotations

import argparse
import json
import math
import urllib.request
from pathlib import Path

import os

ROOT = Path(__file__).resolve().parents[1]
# Путь к конфигу можно переопределить: этот модуль копируют в другие проекты (демо-каталог beauty-vibe)
_CFG_PATH = Path(os.environ.get("RUUSA_CONFIG", ROOT / "data/config/business.json"))
CFG = json.loads(_CFG_PATH.read_text(encoding="utf-8"))
P = CFG["pricing"]
LIM = CFG["logistics_internal"]


def cbr_usd() -> float:
    with urllib.request.urlopen("https://www.cbr-xml-daily.ru/daily_json.js", timeout=10) as r:
        return float(json.load(r)["Valute"]["USD"]["Value"])


def quote(usd: float, weight_kg: float, fx: float, duty_pct: float = 0.0, us_tax_pct: float | None = None,
          us_shipping_usd: float | None = None) -> dict:
    us_tax_pct = P["us_sales_tax_pct"] if us_tax_pct is None else us_tax_pct
    us_shipping_usd = P["us_domestic_shipping_usd_default"] if us_shipping_usd is None else us_shipping_usd
    fx_eff = fx * (1 + P["fx_markup_pct"] / 100)
    goods_usd = usd * (1 + us_tax_pct / 100) + us_shipping_usd
    goods_rub = goods_usd * fx_eff
    courier = max(weight_kg, 0.3) * P["courier_rate_rub_per_kg"]
    duty = goods_rub * duty_pct / 100
    service = max(goods_rub * P["service_fee_pct"] / 100, P["service_fee_min_rub"])
    base = goods_rub + courier + duty + P["packaging_rub"] + service
    reserve = base * P["risk_reserve_pct"] / 100
    pay_fee = (base + reserve) * P["payment_fee_pct"] / 100
    total = base + reserve + pay_fee
    step = P["rounding_rub"]
    total_rounded = int(math.ceil(total / step) * step)
    warnings = []
    share = weight_kg / LIM["suitcase_usable_weight_kg"] * 100
    if share >= 15:
        warnings.append(f"Позиция занимает {share:.0f}% полезного веса чемодана — согласовать место в отправке")
    if weight_kg > LIM["suitcase_usable_weight_kg"]:
        warnings.append(
            f"Вес {weight_kg:g} кг превышает полезную нагрузку чемодана "
            f"({LIM['suitcase_usable_weight_kg']:g} кг) — заказ физически не уедет одной отправкой"
        )
    return {
        "input": {"usd": usd, "weight_kg": weight_kg, "fx_cbr": round(fx, 4), "fx_effective": round(fx_eff, 4), "duty_pct": duty_pct},
        "breakdown_rub": {
            "goods_with_us_tax_and_shipping": round(goods_rub),
            "courier": round(courier),
            "customs": round(duty),
            "packaging": P["packaging_rub"],
            "service_fee": round(service),
            "risk_reserve": round(reserve),
            "payment_fee": round(pay_fee),
        },
        "total_rub": total_rounded,
        "prepayment_rub": int(math.ceil(total_rounded * P["prepayment_pct_preorder"] / 100 / step) * step),
        "margin_rub": round(service),
        "warnings": warnings,
    }


def parcel_quote(weight_kg: float, fx: float | None = None, direction: str = "usa-ru") -> dict:
    """Цена перевозки личной посылки: без сервисного сбора, только логистика.

    Курс не участвует: тариф задан в рублях. fx принимается для совместимости и логируется.
    """
    w = max(float(weight_kg), 0.3)
    courier = w * P["courier_rate_rub_per_kg"]
    base = courier + P["packaging_rub"]
    reserve = base * P["risk_reserve_pct"] / 100
    pay_fee = (base + reserve) * P["payment_fee_pct"] / 100
    total = base + reserve + pay_fee
    step = P["rounding_rub"]
    total_rounded = int(math.ceil(total / step) * step)
    parcel_warnings = []
    if w > LIM.get("parcel_max_weight_kg", 20):
        parcel_warnings.append(
            f"Вес {w:g} кг превышает лимит посылки ({LIM.get('parcel_max_weight_kg', 20):g} кг)"
        )
    return {
        "input": {"weight_kg": w, "direction": direction, "fx": fx},
        "warnings": parcel_warnings,
        "breakdown_rub": {"courier": round(courier), "packaging": P["packaging_rub"],
                          "risk_reserve": round(reserve), "payment_fee": round(pay_fee),
                          "service_fee": 0},
        "total_rub": total_rounded,
        "service_fee_applied": False,
    }


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--usd", type=float, required=True, help="цена товара в магазине США без налога")
    ap.add_argument("--weight", type=float, required=True, help="вес с упаковкой, кг")
    ap.add_argument("--fx", type=float, help="курс USD/RUB (по умолчанию ЦБ РФ)")
    ap.add_argument("--duty-pct", type=float, default=0.0)
    ap.add_argument("--us-tax-pct", type=float)
    ap.add_argument("--us-shipping", type=float)
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    fx = a.fx or cbr_usd()
    q = quote(a.usd, a.weight, fx, a.duty_pct, a.us_tax_pct, a.us_shipping)
    if a.json:
        print(json.dumps(q, ensure_ascii=False, indent=2))
        return
    print(f"Курс ЦБ {q['input']['fx_cbr']} → расчётный {q['input']['fx_effective']}")
    for k, v in q["breakdown_rub"].items():
        print(f"  {k:<34}{v:>10,} ₽".replace(",", " "))
    print(f"ИТОГО клиенту: {q['total_rub']:,} ₽ · предоплата {q['prepayment_rub']:,} ₽ · наша маржа ≈ {q['margin_rub']:,} ₽".replace(",", " "))
    for w in q["warnings"]:
        print("⚠", w)


if __name__ == "__main__":
    main()
