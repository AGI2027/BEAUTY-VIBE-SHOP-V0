// Статические проверки страниц: ярлык «Демо-версия», открыт для индексации, CSP, SEO, форма заявки, Telegram, a11y-базис, позитивные тексты.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { EDITS } from '../scripts/content.mjs';

const root = new URL('../', import.meta.url);
// Хост бэкенда — одна константа SERVICE_ORIGIN в assets/js/config.js
const API_ORIGIN = /^export const SERVICE_ORIGIN = '(https:\/\/[a-z0-9.-]+)';/m.exec(readFileSync(new URL('assets/js/config.js', root), 'utf8'))[1];
const PAGES = ['index', 'shop', 'product', 'edits', 'how', 'gift', 'calc', 'track', 'compare', 'faq', 'legal', 'favorites'];
const files = [...PAGES.map((p) => `${p}.html`), ...PAGES.map((p) => `en/${p}.html`), '404.html'];
const read = (f) => readFileSync(new URL(f, root), 'utf8');
const SITE = 'https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/';
const src = (p) => `bv_${p === 'index' ? 'home' : p}`;
const visible = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<head>[\s\S]*?<\/head>/, '').replace(/<[^>]+>/g, ' ');

test('one unobtrusive demo label per page, none in title/description', () => {
  for (const f of files) {
    const h = read(f);
    assert.match(h, /<meta name="robots" content="index, follow">/, f);
    assert.ok(!h.includes('noindex'), `${f} noindex`);
    assert.equal((h.match(/data-demo-label/g) || []).length, 1, `${f} demo label`);
    assert.ok(!/class="demo-banner"/.test(h), `${f} big demo banner`);
    const title = /<title>([^<]+)<\/title>/.exec(h)[1];
    assert.ok(!/демо|demo/i.test(title), `${f} title`);
    const desc = /<meta name="description" content="([^"]+)"/.exec(h)[1];
    assert.ok(!/демо|demo/i.test(desc), `${f} description`);
    assert.ok(!/ДЕМО|\bDEMO\b/.test(visible(h)), `${f} uppercase DEMO tag`);
    assert.match(h, /<a class="skip" href="#main">/, f);
    assert.match(h, /<main id="main"/, f);
    assert.equal((h.match(/<h1[\s>]/g) || []).length, 1, `${f} one h1`);
  }
  assert.ok(read('how.html').includes('Демо-версия: оплата показана как пример*.'));
  assert.ok(read('how.html').includes('* см. п. 15.1'));
});

// Правило сносок (D7/D8, позитивная политика): на витрине нет разметки сносок и старых *N;
// сноска — знак * и строка «* см. п. N.M» / «* see section N.M», номер есть в data/legal-clauses.json.
test('footnotes: no markup or *N, every section number is in the registry; legal lists all clauses', () => {
  const reg = JSON.parse(readFileSync(new URL('../data/legal-clauses.json', import.meta.url), 'utf8'));
  const nums = new Set(reg.clauses.map((c) => c.n));
  for (const f of files) {
    const h = read(f);
    assert.ok(!/class="fnref"|data-footnotes|class="fn-n"/.test(h), `${f} footnote markup`);
    const v = visible(h);
    assert.ok(!/\*\d{1,2}\b/.test(v), `${f} has *N marker`);
    for (const m of v.matchAll(/(?:см\. п\.|see sections?) (\d+\.\d+(?:, \d+\.\d+)*)/g)) for (const n of m[1].split(', ')) assert.ok(nums.has(n), `${f} ${n}`);
  }
  for (const f of ['legal.html', 'en/legal.html']) {
    const h = read(f);
    for (const c of reg.clauses) assert.ok(h.includes(`id="p${c.n.replace('.', '-')}"`), `${f} ${c.n}`);
    assert.ok(h.includes('id="pd"'), f);
    assert.ok(h.includes(f.startsWith('en/') ? 'We use your data only to contact you about your request and fulfil your order*. ✅' : 'Ваши данные используем только для связи по заявке и вашего заказа*. ✅'), `${f} privacy line`);
    assert.ok(!h.includes('/delete_my_data'), f);
    assert.ok(h.includes('id="terms"'), f);
  }
  const ru = read('legal.html');
  for (const must of ['Предоплата 50%', 'оплачивается отдельно', 'выкупается в США под конкретного клиента', 'обработку персональных данных', 'Все подробности уточняйте у менеджера']) assert.ok(ru.includes(must), must);
});

test('lang attributes and language switch', () => {
  for (const p of PAGES) {
    assert.match(read(`${p}.html`), /<html lang="ru">/);
    assert.match(read(`${p}.html`), new RegExp(`href="en/${p}.html"`));
    assert.match(read(`en/${p}.html`), /<html lang="en-US">/);
    assert.match(read(`en/${p}.html`), new RegExp(`href="../${p}.html"`));
  }
});

test('SEO: canonical, Open Graph, twitter:card on every page; sitemap and robots', () => {
  const sm = read('sitemap.xml');
  for (const lang of ['ru', 'en']) for (const p of PAGES) {
    const f = lang === 'en' ? `en/${p}.html` : `${p}.html`;
    const h = read(f);
    const url = SITE + (lang === 'en' ? 'en/' : '') + (p === 'index' ? '' : `${p}.html`);
    assert.ok(h.includes(`<link rel="canonical" href="${url}">`), `${f} canonical`);
    assert.ok(h.includes(`<meta property="og:url" content="${url}">`), `${f} og:url`);
    assert.match(h, /<meta property="og:title" content="[^"]+">/, f);
    assert.match(h, /<meta property="og:description" content="[^"]+">/, f);
    assert.ok(h.includes(`<meta property="og:image" content="${SITE}assets/img/og-cover.png">`), `${f} og:image`);
    assert.ok(h.includes('<meta property="og:image:width" content="1200">') && h.includes('<meta property="og:image:height" content="630">'), f);
    assert.ok(h.includes('<meta name="twitter:card" content="summary_large_image">'), f);
    assert.match(sm, new RegExp(`<url><loc>${url.replace(/[.]/g, '\\.')}</loc><lastmod>\\d{4}-\\d{2}-\\d{2}</lastmod></url>`), `sitemap ${url}`);
    assert.match(h, /<meta name="description" content="[^"]{20,}">/, `${f} description`);
  }
  for (const f of ['index.html', 'en/index.html']) assert.match(read(f), /<script type="application\/ld\+json">\{[^<]*"@type":"Organization"[^<]*"name":"RUUSA"[^<]*"@type":"WebSite"[^<]*<\/script>/, `${f} JSON-LD`);
  for (const f of ['index.html', 'en/index.html']) {
    assert.ok(read(f).includes('<meta name="google-site-verification" content="t4rqd8su1_i8IIQq07QUH1QCUPhUZCHlAaZtC27Poxg" />'), f);
    assert.ok(read(f).includes('<meta name="yandex-verification" content="e0171ae09e9485e3" />'), f);
  }
  assert.match(read('robots.txt'), /^Allow: \/$/m);
  assert.ok(!/^Disallow:/m.test(read('robots.txt')));
  assert.match(read('robots.txt'), /^Sitemap: https:\/\/agi2027\.github\.io\/BEAUTY-VIBE-SHOP-V0\/sitemap\.xml$/m);
  const png = readFileSync(new URL('assets/img/og-cover.png', root));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
});

test('CSP meta is first in head; leads API allowed; no inline script, style, or handlers', () => {
  for (const f of files) {
    const h = read(f);
    assert.match(h, /<head>\n<meta charset="utf-8">\n<meta http-equiv="Content-Security-Policy" content="default-src 'self';[^"]*"/, f);
    assert.ok(h.includes(`connect-src 'self' ${API_ORIGIN}; font-src`), `${f} CSP backend API`);
    assert.match(h, /img-src 'self' data:/, f);
    assert.ok(!/<script(?![^>]*\ssrc=)(?![^>]*type="application\/ld\+json")[^>]*>/i.test(h), `${f} inline script`);
    assert.ok(!/<style/i.test(h), `${f} style tag`);
    assert.ok(!/\sstyle="/i.test(h), `${f} style attr`);
    assert.ok(!/\son[a-z]+="/i.test(h), `${f} inline handler`);
    assert.ok(!/fonts\.googleapis|cdn\.|unpkg|jsdelivr/i.test(h), `${f} external asset`);
  }
});

test('lead form on every page: contact group (Telegram/WhatsApp/MAX/phone, red asterisk), optional email, privacy line, honeypot', () => {
  for (const lang of ['ru', 'en']) for (const p of PAGES) {
    const f = lang === 'en' ? `en/${p}.html` : `${p}.html`;
    const h = read(f);
    const form = /<form class="lead-form"[\s\S]*?<\/form>/.exec(h);
    assert.ok(form, `${f} lead form`);
    const fm = form[0];
    assert.ok(fm.includes(`data-source="${src(p)}"`), `${f} source`);
    const names = new Set([...fm.matchAll(/<(?:input|textarea|select)[^>]*name="([^"]+)"/g)].map((m) => m[1]));
    const visibleFields = [...names].filter((n) => !['product_slug', 'price_usd', 'category', 'website'].includes(n));
    assert.deepEqual(visibleFields.sort(), ['email', 'max', 'name', 'phone', 'telegram', 'vk', 'what', 'whatsapp'], f);
    assert.match(fm, /<label for="l-vk">[^<*]*(по желанию|optional)[^<*]*<\/label><input id="l-vk" name="vk"/, `${f} optional vk`);
    const group = /<fieldset class="field contact-field" name="contacts"[^>]*><legend>[^<]+<span class="req" aria-hidden="true">\*<\/span><\/legend>[\s\S]*?<\/fieldset>/.exec(fm);
    assert.ok(group, `${f} contact group with asterisk`);
    for (const n of ['telegram', 'whatsapp', 'max', 'phone']) assert.ok(group[0].includes(`name="${n}"`), `${f} ${n} in group`);
    assert.ok(!group[0].includes('name="email"'), `${f} email outside group`);
    assert.match(fm, /<label for="l-email">[^<*]*(по желанию|optional)[^<*]*<\/label><input id="l-email" name="email" type="email"/, `${f} optional email`);
    assert.ok(!/name="(telegram|whatsapp|max|phone|email)"[^>]*required/.test(fm), `${f} channels not individually required`);
    assert.ok(!fm.includes('type="checkbox"') && !fm.includes('name="consent"') && !fm.includes('name="contact_method"'), `${f} no checkbox / old radio`);
    assert.ok(fm.includes(lang === 'en'
      ? '<p class="consent-note">We care about your privacy. We use your data only to contact you about your request and fulfil your order*². <span aria-hidden="true">✅</span></p>\n<p class="small muted lead-fn">*¹ WhatsApp is a service of Meta Platforms Inc.; see section 9.3 · *² see section 10.3</p>'
      : '<p class="consent-note">Заботимся о вашей конфиденциальности. Ваши данные используем только для связи по заявке и вашего заказа*². <span aria-hidden="true">✅</span></p>\n<p class="small muted lead-fn">*¹ WhatsApp — сервис компании Meta Platforms Inc.; см. п. 9.3 · *² см. п. 10.3</p>'), `${f} privacy line`);
    assert.match(fm, /<div class="hp" aria-hidden="true">[\s\S]*name="website"[^>]*tabindex="-1"/, `${f} honeypot`);
    assert.ok(fm.includes(`https://t.me/ruusa_bot?start=${src(p)}`), `${f} form telegram`);
    assert.ok(fm.includes('data-chat-open'), `${f} chat button in form`);
    assert.ok(h.includes('class="sticky-cta"'), `${f} sticky cta`);
  }
});

test('Telegram: page start param, footer channel/group/bot, hero CTAs', () => {
  for (const lang of ['ru', 'en']) for (const p of PAGES) {
    const f = lang === 'en' ? `en/${p}.html` : `${p}.html`;
    const h = read(f);
    assert.ok(h.includes(`href="https://t.me/ruusa_bot?start=${src(p)}"`), `${f} tg start`);
    for (const u of ['https://t.me/ruusashop', 'https://t.me/ruusagroup', 'https://t.me/ruusa_bot']) assert.ok(h.includes(`href="${u}`), `${f} ${u}`);
  }
  const home = read('index.html');
  const hero = /<section class="hero"[\s\S]*?<\/section>/.exec(home)[0];
  assert.ok(hero.includes('>Оставить заявку</a>') && hero.includes('href="#lead"'), 'hero lead');
  assert.ok(hero.includes('href="https://t.me/ruusa_bot?start=bv_home">Написать в Telegram</a>'), 'hero tg');
  assert.ok(read('404.html').includes('https://t.me/ruusa_bot?start=bv_404'));
});

test('cards: «Заказать» opens the lead form with product data; «Заказать в Telegram» uses prod_<slug>', () => {
  const h = read('shop.html');
  const cards = (h.match(/<li class="card"/g) || []).length;
  assert.ok(cards >= 30);
  assert.equal((h.match(/data-order="[a-z0-9-]+"/g) || []).length, cards);
  assert.equal((h.match(/href="https:\/\/t\.me\/ruusa_bot\?start=prod_[a-z0-9-]+"/g) || []).length, cards);
  assert.ok(h.includes('data-order="olaplex-no4-shampoo-liter"'), 'every item orderable');
  assert.equal((h.match(/Доставка по РФ оплачивается отдельно\./g) || []).length, cards);
  assert.ok(!/preorder\.html/.test(files.map(read).join('\n')), 'old RUUSA preorder links removed');
});

test('positive copy: no competitor comparison, price justification, or guarantees', () => {
  const all = files.filter((f) => !/legal\.html$/.test(f)).map((f) => visible(read(f))).join('\n');
  assert.ok(!/посредник|маркетплейс|в рознице РФ|Russian retail|дороже|дешевле|cheaper|more expensive|честнее|гарантируем|guarantee|100% оригинал/i.test(all));
  assert.ok(!/\bне\b|\bнет\b/i.test(visible(read('index.html')).replace(/оплата не списывается/g, '')), 'index: affirmative copy');
  assert.ok(read('faq.html').includes('Все подробности уточняйте у менеджера.'));
});

test('index H1', () => {
  assert.ok(read('index.html').includes('<h1 id="h1">Косметика и парфюмерия из США — под ваш заказ</h1>'));
  assert.ok(read('index.html').includes('Доставляет RUUSA ✈'));
  assert.ok(read('en/index.html').includes('Cosmetics and fragrance from the U.S. — made to order'));
});

test('edits: four collections with 40–80 word intros in both languages', () => {
  assert.equal(EDITS.length, 4);
  const words = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  for (const e of EDITS) for (const lang of ['ru', 'en']) {
    const n = words(e[lang].intro);
    assert.ok(n >= 40 && n <= 80, `${e.id}/${lang}: ${n} words`);
  }
  assert.deepEqual(EDITS.map((e) => e.ru.title), ['Только в США', 'Новогодние наборы', 'Нишевая парфюмерия', 'Компактные хиты']);
});

test('JS uses no innerHTML/eval, stores keys only under bvs:v0:, posts leads to the RUUSA bot API', () => {
  for (const f of readdirSync(new URL('assets/js/', root))) {
    const js = read(`assets/js/${f}`);
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/.test(js), f);
    if (f !== 'app.js') assert.ok(!/serviceWorker/.test(js), f); // SW регистрируется только в app.js
    for (const m of js.matchAll(/localStorage\.(?:get|set|remove)Item\(([^)]*)\)/g)) assert.match(m[1], /^KEY \+/, f);
  }
  const app = read('assets/js/app.js');
  assert.match(app, /const KEY = 'bvs:v0:'/);
  assert.match(app, /credentials: 'omit'/);
  assert.match(read('assets/js/config.js'), /export const TIMEOUT_MS = 12000;/);
  assert.match(app, /const LEADS_URL = LEADS_API;/);
  assert.ok(!/checked\) \{ setMsg\(L\.consent/.test(app), 'no consent checkbox validation');
  assert.match(app, /consent: true/);
  assert.match(app, /website: v\.website/);
});

test('gift page lead form sends gift-cards category (RU + EN)', () => {
  for (const f of ['gift.html', 'en/gift.html']) {
    const html = readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');
    assert.match(html, /data-lead-form[^>]*data-category="gift-cards"/, f);
    assert.match(html, /name="category" value="gift-cards"/, f);
  }
});
