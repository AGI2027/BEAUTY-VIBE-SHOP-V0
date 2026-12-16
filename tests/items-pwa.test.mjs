// Проход 2026-12-11: статические карточки item-<slug>.html (JSON-LD Product/BreadcrumbList), x-default, deep links, PWA.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const has = (p) => existsSync(new URL(p, root));
const SITE = 'https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/';
const data = JSON.parse(read('data/beauty.json'));
const lds = (h) => [...h.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)].map((m) => JSON.parse(m[1]));

test('every item has RU+EN static page with Product (RUB, PreOrder) + BreadcrumbList JSON-LD, canonical, x-default', () => {
  assert.ok(data.items.length >= 30);
  const sm = read('sitemap.xml');
  for (const it of data.items) for (const lang of ['ru', 'en']) {
    const f = `${lang === 'en' ? 'en/' : ''}item-${it.slug}.html`;
    assert.ok(has(f), f);
    const h = read(f);
    const url = `${SITE}${lang === 'en' ? 'en/' : ''}item-${it.slug}.html`;
    assert.ok(h.includes(`<link rel="canonical" href="${url}">`), f);
    assert.ok(h.includes(`<link rel="alternate" hreflang="x-default" href="${SITE}item-${it.slug}.html">`), f);
    assert.ok(h.includes(`<meta property="og:image" content="${SITE}assets/img/og-cover.png">`), f);
    assert.ok(sm.includes(`<loc>${url}</loc>`), `sitemap ${url}`);
    const ld = lds(h);
    const p = ld.find((x) => x['@type'] === 'Product');
    assert.ok(p, f);
    assert.equal(p.brand.name, it.brand);
    assert.equal(p.offers.priceCurrency, 'RUB');
    assert.equal(p.offers.availability, 'https://schema.org/PreOrder');
    assert.ok(Number.isInteger(p.offers.price) && p.offers.price > 0, f);
    assert.equal(ld.find((x) => x['@type'] === 'BreadcrumbList').itemListElement.length, 3, f);
    assert.match(h, /<img src="[^"]*assets\/img\/p\/[a-z0-9-]+\.svg" alt="" width="400" height="400"/);
    const starts = [...h.matchAll(/beautyvibeshopbot\?start=(prod_[^"]+)"/g)].map((m) => decodeURIComponent(m[1]));
    assert.ok(starts.includes(`prod_${it.slug}`), f);
    for (const s of starts) assert.match(s, /^prod_[a-z0-9-]{1,59}$/);
  }
  assert.ok(lds(read('shop.html')).some((x) => x['@type'] === 'BreadcrumbList'));
});

test('cards link to static item pages; card images are lazy with width/height', () => {
  const h = read('shop.html');
  const links = [...h.matchAll(/class="card-link" href="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(links.length, data.items.length);
  for (const l of links) { assert.match(l, /^item-[a-z0-9-]+\.html$/); assert.ok(has(l), l); }
  for (const m of h.matchAll(/<img [^>]*>/g)) if (m[0].includes('assets/img/p/')) assert.match(m[0], /width="\d+" height="\d+" loading="lazy"/);
});

test('PWA: manifest + icons, network-first same-origin service worker, CSP allows self only', () => {
  const m = JSON.parse(read('manifest.webmanifest'));
  assert.equal(m.start_url, './');
  for (const i of m.icons) assert.ok(has(i.src), i.src);
  assert.ok(m.icons.some((i) => i.purpose === 'maskable'));
  const sw = read('sw.js');
  assert.match(sw, /const CACHE = 'bv-[0-9a-f]+'/);
  assert.ok(sw.includes('networkFirst') && sw.includes('url.origin !== self.location.origin'));
  for (const f of ['index.html', 'en/shop.html', `item-${data.items[0].slug}.html`]) {
    const h = read(f);
    assert.match(h, /worker-src 'self'; manifest-src 'self'/, f);
    assert.match(h, /<link rel="manifest" href="(\.\.\/)?manifest\.webmanifest">/, f);
  }
  assert.ok(read('assets/js/app.js').includes("navigator.serviceWorker.register(new URL('../../sw.js'"));
  assert.ok(has('d59400f38c5c8469f15e1e8a24ed37e7.txt'), 'IndexNow key kept');
});
