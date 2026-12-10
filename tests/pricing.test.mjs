// Контрольные векторы расчёта = ruusa_core/pricing.py (half-up до копейки, три шага).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { quote, parseFx, fmtRub, fmtRubApprox, fmtDate, divHalfUp } from '../assets/js/pricing.js';

test('golden vector: 200 USD × 82.7961 × 1.75 → 28 978,64 / 14 489,32', () => {
  const q = quote(200, '82.7961', 75);
  assert.equal(q.usdInRubK, 1655922);
  assert.equal(q.goodsK, 2897864);
  assert.equal(q.prepayK, 1448932);
  assert.equal(q.workK + q.usdInRubK, q.goodsK);
  assert.equal(q.restK + q.prepayK, q.goodsK);
  assert.equal(fmtRub(q.goodsK, 'ru'), '28\u00a0978,64\u00a0₽');
  assert.equal(fmtRub(q.prepayK, 'ru'), '14\u00a0489,32\u00a0₽');
  assert.equal(fmtRub(q.goodsK, 'en'), '28,978.64\u00a0₽');
});

test('golden vector: 200 USD × 82.7961 × 1.80 → 29 806,60 / 14 903,30', () => {
  const q = quote(200, '82.7961', 80);
  assert.equal(q.goodsK, 2980660);
  assert.equal(q.prepayK, 1490330);
});

test('golden vector: 200 USD × 83.2502 × 1.75 → 29 137,57 / 14 568,79', () => {
  const q = quote(200, '83.2502', 75);
  assert.equal(q.goodsK, 2913757);
  assert.equal(q.prepayK, 1456879);
});

test('half-up, not half-even', () => {
  assert.equal(divHalfUp(5, 2), 3);
  assert.equal(divHalfUp(25, 10), 3);
  assert.equal(divHalfUp(15, 10), 2);
  // 28978.635 → 28978.64 (half-even дал бы .64 тоже, проверяем .625 → .63)
  assert.equal(divHalfUp(2897862 * 100 + 50, 100), 2897863);
});

test('fx validation rejects absurd or malformed rates', () => {
  assert.equal(parseFx('82.7961'), 827961);
  assert.equal(parseFx('82.8'), 828000);
  assert.equal(parseFx('29.9999'), null);
  assert.equal(parseFx('300.0001'), null);
  assert.equal(parseFx('abc'), null);
  assert.equal(parseFx('1e2'), null);
  assert.throws(() => quote(100, 'x', 80));
});

test('card approximation rounds to 100 ₽', () => {
  assert.equal(fmtRubApprox(2897864, 'ru'), '≈\u00a029\u00a0000\u00a0₽');
  assert.equal(fmtRubApprox(1573126, 'ru'), '≈\u00a015\u00a0700\u00a0₽');
});

test('date formatting is timezone-free', () => {
  assert.equal(fmtDate('2026-12-10', 'ru'), '10.12.2026');
  assert.equal(fmtDate('2026-12-10', 'en'), 'Dec 10, 2026');
});

test('every catalog price_rub_ref equals the client formula at the bundled rate', () => {
  const d = JSON.parse(readFileSync(new URL('../data/beauty.json', import.meta.url)));
  for (const it of d.items) {
    const q = quote(it.price_usd_ref, d.fx.usd_rub, it.markup_pct);
    assert.equal(q.goodsK, Math.round(it.price_rub_ref * 100), it.slug);
  }
});
