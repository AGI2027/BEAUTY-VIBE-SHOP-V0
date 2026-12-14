// Публичные данные: allowlist полей, только bv-позиции (cosmetics/perfume), сноски — номера пунктов реестра.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ALLOWED_FIELDS, deriveSub } from '../scripts/build.mjs';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url)));
const beauty = read('data/beauty.json');
const catalog = read('data/catalog.json');
// Имена собираются из частей, чтобы scripts/check.sh не путал тест с утечкой.
const FORBIDDEN = ['cost' + '_rub', 'purchase' + '_price', 'price_usd' + '_cost', 'cost_usd', 'buy_price', 'supplier', 'margin', 'source_url', 'price_source_url', 'coupon', 'cashback', 'courier'];

test('descriptions are affirmative (no «не дешевле $90», no demo-limit wording)', () => {
  for (const it of beauty.items) {
    assert.ok(!/не дешевле|meets the \$90 minimum|Демо-пример|Demo limit|НЕ В ЧЕМОДАН|NOT IN TRUNK/.test(`${it.desc_ru} ${it.desc_en} ${it.title_ru} ${it.title_en}`), it.slug);
  }
});

test('only bv items from cosmetics and perfume', () => {
  const expected = catalog.items.filter((i) => i.bv === true).map((i) => i.slug).sort();
  assert.deepEqual(beauty.items.map((i) => i.slug).sort(), expected);
  assert.ok(beauty.items.length >= 30);
  for (const it of beauty.items) {
    assert.equal(it.bv, true, it.slug);
    assert.ok(['cosmetics', 'perfume'].includes(it.cat), it.slug);
  }
});

test('items contain only allowlisted fields', () => {
  for (const it of beauty.items) for (const k of Object.keys(it)) assert.ok(ALLOWED_FIELDS.includes(k), `${it.slug}.${k}`);
  assert.deepEqual(Object.keys(beauty).sort(), ['fx', 'items', 'origin', 'subs', 'version']);
  assert.deepEqual(Object.keys(beauty.fx).sort(), ['effective_date', 'source', 'usd_rub']);
});

test('no internal fields anywhere in public data', () => {
  const text = readFileSync(new URL('../data/beauty.json', import.meta.url), 'utf8').toLowerCase();
  for (const f of FORBIDDEN) assert.ok(!text.includes(`"${f}`), f);
});

// D24: стоп-листов нет (Apple Gift Card, карты магазинов США и товары Meta — в каталоге RUUSA с *).
// Здесь проверяем, что в текстах товаров нет старых маркеров *N, а сноски — пункты реестра.
test('item footnotes are registry clauses, no old *N markers', () => {
  const reg = JSON.parse(readFileSync(new URL('../data/legal-clauses.json', import.meta.url), 'utf8'));
  const nums = new Set(reg.clauses.map((c) => c.n));
  for (const it of beauty.items) {
    assert.ok(!/\*\d/.test(`${it.title_ru} ${it.title_en} ${it.desc_ru} ${it.desc_en}`), it.slug);
    for (const n of it.footnotes) assert.ok(nums.has(n), `${it.slug} ${n}`);
  }
});

test('value bounds and shapes', () => {
  for (const it of beauty.items) {
    assert.match(it.slug, /^[a-z0-9-]{3,64}$/);
    assert.ok(it.price_usd_ref >= 90 && it.price_usd_ref <= 10000, it.slug);
    assert.ok(Number.isInteger(it.markup_pct) && it.markup_pct >= 50 && it.markup_pct <= 100, it.slug);
    assert.ok(['makeup', 'skincare', 'body', 'hair', 'fragrance'].includes(it.sub), it.slug);
    assert.ok(['bottle', 'compact', 'jar', 'tube', 'lipstick'].includes(it.motif), it.slug);
    assert.equal(it.sub, deriveSub(it), it.slug);
    assert.ok(Array.isArray(it.footnotes), it.slug);
  }
});

test('every item has a deterministic SVG illustration without demo tags or raster images', () => {
  const files = readdirSync(new URL('../assets/img/p/', import.meta.url));
  assert.equal(files.length, beauty.items.length);
  for (const it of beauty.items) {
    const svg = readFileSync(new URL(`../assets/img/p/${it.slug}.svg`, import.meta.url), 'utf8');
    assert.ok(!svg.includes('ДЕМО'), it.slug);
    assert.ok(!/<image|href=|<script/i.test(svg), it.slug);
  }
});
