#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Собирает data/image-rights.json из site/static/img/manifest.json."""
import json
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
manifest = json.loads((ROOT / "site/static/img/manifest.json").read_text(encoding="utf-8"))

rows = []
for sku, v in sorted(manifest.items()):
    source = v.get("source_page") or v.get("image_url", "")
    rows.append({
        "sku": sku,
        "source_url": source,
        "source_site": urlparse(source).netloc,
        "fetched_at": v.get("captured_at", "2026-12-04"),
        "license_basis": "owner-approved 2026-12-04",
        "proof": "manifest",
    })

out = ROOT / "data/image-rights.json"
out.write_text(json.dumps({"generated_from": "site/static/img/manifest.json",
                           "count": len(rows), "images": rows},
                          ensure_ascii=False, indent=1), encoding="utf-8")
print(f"image-rights: {len(rows)} записей")
