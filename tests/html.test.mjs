// Статические проверки страниц: ДЕМО, noindex, CSP, сноски, a11y-базис, честность, без PII.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { EDITS } from '../scripts/content.mjs';

const root = new URL('../', import.meta.url);
const PAGES = ['index', 'shop', 'product', 'edits', 'how', 'gift', 'faq', 'legal', 'favorites'];
const files = [...PAGES.map((p) => `${p}.html`), ...PAGES.map((p) => `en/${p}.html`), '404.html'];
const read = (f) => readFileSync(new URL(f, root), 'utf8');

test('all pages exist and carry the mandatory DEMO markers', () => {
  for (const f of files) {
    const h = read(f);
    assert.match(h, /<meta name="robots" content="noindex, nofollow, noarchive">/, f);
    assert.match(h, /<title>(ДЕМО|DEMO \(ДЕМО\)) · [^<]+<\/title>/, f);
    assert.ok(h.includes('ДЕМО'), f);
    assert.match(h, /<footer[^>]*data-footnotes="15"/, f);
    for (let n = 1; n <= 15; n++) assert.ok(h.includes(`id="fn${n}"`), `${f} fn${n}`);
    assert.match(h, /class="demo-banner"/, f);
    assert.match(h, /<a class="skip" href="#main">/, f);
    assert.match(h, /<main id="main"/, f);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, `${f} one h1`);
  }
});

test('lang attributes and language switch', () => {
  for (const p of PAGES) {
    assert.match(read(`${p}.html`), /<html lang="ru">/);
    assert.match(read(`${p}.html`), new RegExp(`href="en/${p}.html"`));
    assert.match(read(`en/${p}.html`), /<html lang="en-US">/);
    assert.match(read(`en/${p}.html`), new RegExp(`href="../${p}.html"`));
  }
});

test('CSP meta is first in head; no inline script, style, or handlers', () => {
  for (const f of files) {
    const h = read(f);
    assert.match(h, /<head>\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src 'self';[^"]*connect-src 'self' https:\/\/ruusashop\.pplx\.app;[^"]*"/, f);
    assert.match(h, /img-src 'self' data:/, f);
    assert.ok(!/<script(?![^>]*\ssrc=)[^>]*>/i.test(h), `${f} inline script`);
    assert.ok(!/<style/i.test(h), `${f} style tag`);
    assert.ok(!/\sstyle="/i.test(h), `${f} style attr`);
    assert.ok(!/\son[a-z]+="/i.test(h), `${f} inline handler`);
    assert.ok(!/fonts\.googleapis|cdn\.|unpkg|jsdelivr/i.test(h), `${f} external asset`);
  }
});

test('partner disclosure on every page', () => {
  for (const p of PAGES) {
    assert.ok(read(`${p}.html`).includes('Предзаказ оформляется на демо-сайте RUUSA (партнёрский проект)'), p);
    assert.ok(read(`en/${p}.html`).includes('Preorders are placed on the RUUSA demo site (partner project)'), p);
  }
  assert.ok(read('404.html').includes('Предзаказ оформляется на демо-сайте RUUSA (партнёрский проект)'));
});

test('no PII or payment fields', () => {
  for (const f of files) {
    const h = read(f);
    assert.ok(!/type="(email|tel|password)"/i.test(h), f);
    assert.ok(!/autocomplete="(name|email|tel|street-address|cc-[a-z-]+)"/i.test(h), f);
    assert.ok(!/card number|номер карты|cvc|cvv/i.test(h), f);
  }
});

test('preorder links go only to RUUSA with from=bvs', () => {
  const ru = read('shop.html');
  const en = read('en/shop.html');
  assert.match(ru, /href="https:\/\/agi2027\.github\.io\/RUUSA-SHOP-V0\/preorder\.html\?slug=le-labo-santal-33-50&amp;from=bvs"/);
  assert.match(en, /href="https:\/\/agi2027\.github\.io\/RUUSA-SHOP-V0\/en\/preorder\.html\?slug=le-labo-santal-33-50&amp;from=bvs"/);
  assert.ok(!ru.includes('preorder.html?slug=olaplex-no4-shampoo-liter'), 'not-in-trunk item must not be preorderable');
  for (const f of files) for (const m of read(f).matchAll(/preorder\.html[^"]*/g)) assert.match(m[0], /^preorder\.html\?slug=[a-z0-9-]+&amp;from=bvs$/, f);
  for (const page of ['track.html', 'flights.html', 'delivery.html']) assert.ok(read('index.html').includes(`RUUSA-SHOP-V0/${page}`) || read('how.html').includes(`RUUSA-SHOP-V0/${page}`), page);
  assert.ok(read('gift.html').includes('RUUSA-SHOP-V0/gift-cards.html'));
  assert.ok(read('en/gift.html').includes('RUUSA-SHOP-V0/en/gift-cards.html'));
});

test('honest price exclusions next to prices', () => {
  const h = read('shop.html');
  const cards = (h.match(/<li class="card"/g) || []).length;
  assert.equal((h.match(/Без учёта доставки по РФ/g) || []).length, cards);
  assert.ok(cards >= 30);
  assert.ok(read('legal.html').includes('legal-5') && read('legal.html').includes('legal-8') && read('legal.html').includes('legal-10'));
  assert.ok(!/в наличии|осталось \d+ шт|100% оригинал|гарантируем/i.test(files.map(read).join('\n').replace(/не пишем «100% оригинал»/g, '')));
});

test('index H1 and seal', () => {
  const h = read('index.html');
  assert.ok(h.includes('<h1 id="h1">Американская бьюти-полка — по предзаказу</h1>'));
  assert.ok(h.includes('Доставляет RUUSA ✈'));
  assert.ok(read('en/index.html').includes('The American beauty shelf — on preorder'));
});

test('edits: four collections with 60–80 word intros in both languages', () => {
  assert.equal(EDITS.length, 4);
  const words = (s) => s.replace(/\*\d+/g, '').split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  for (const e of EDITS) for (const lang of ['ru', 'en']) {
    const n = words(e[lang].intro);
    assert.ok(n >= 60 && n <= 80, `${e.id}/${lang}: ${n} words`);
  }
  assert.deepEqual(EDITS.map((e) => e.ru.title), ['Только в США', 'Новогодние наборы', 'Нишевая парфюмерия', 'Золотая зона']);
});

test('JS uses no innerHTML/eval and stores keys only under bvs:v0:', () => {
  for (const f of readdirSync(new URL('assets/js/', root))) {
    const js = read(`assets/js/${f}`);
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/.test(js), f);
    assert.ok(!/serviceWorker/.test(js), f);
    for (const m of js.matchAll(/localStorage\.(?:get|set|remove)Item\(([^)]*)\)/g)) assert.match(m[1], /^KEY \+/, f);
  }
  assert.match(read('assets/js/app.js'), /const KEY = 'bvs:v0:'/);
  assert.match(read('assets/js/app.js'), /credentials: 'omit'/);
  assert.match(read('assets/js/app.js'), /FX_TIMEOUT_MS = 12000/);
});
