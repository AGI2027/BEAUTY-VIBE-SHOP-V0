#!/usr/bin/env node
// Генератор витрины Beauty Vibe. Без зависимостей: node scripts/build.mjs
// Вход: data/catalog.json (публичный каталог RUUSA, только поля из allowlist).
// Выход (коммитится): data/beauty.json, assets/img/p/*.svg, *.html (RU), en/*.html (EN, американский английский), sitemap.xml.
// Сборка детерминирована: без дат и случайностей, поэтому CI проверяет `git diff` после пересборки.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { quote, fmtRubApprox, fmtUsd, fmtFx, fmtDate, parseFx } from '../assets/js/pricing.js';
import { S, EDITS, FAQ, LEGAL_NOTES, SUBS, cleanDesc } from './content.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RUUSA = 'https://agi2027.github.io/RUUSA-SHOP-V0/';
const SITE = 'https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/';

// ---------- data ----------
export const ALLOWED_FIELDS = [
  'slug', 'cat', 'sub', 'motif', 'brand', 'title_ru', 'title_en', 'desc_ru', 'desc_en',
  'price_usd_ref', 'markup_pct', 'price_rub_ref', 'weight_kg', 'dims_cm', 'liquid_ml', 'battery',
  'golden_zone', 'trunk_score', 'not_in_trunk', 'warnings', 'footnotes', 'tags', 'bundle_qty',
  'price_estimated', 'bv', 'hue',
];

/** Подкатегория по ключевым словам (порядок правил важен). */
export function deriveSub(it) {
  const t = `${it.title_en} ${it.title_ru} ${it.desc_en}`.toLowerCase();
  if (it.cat === 'perfume') return 'fragrance';
  if (/shampoo|hair|шампун|волос/.test(t)) return 'hair';
  if (/body|bum bum|для тела/.test(t)) return 'body';
  if (/mask|маска/.test(t)) return 'skincare';
  const title = `${it.title_en} ${it.title_ru}`.toLowerCase();
  if (/blush|lip|gloss|lipstick|powder|paint|tint|помад|румян|блеск|пудр|губ/.test(title)) return 'makeup';
  if (/essence|serum|sunscreen|spf|cream|crème|эссенц|сыворот|крем/.test(t)) return 'skincare';
  return 'skincare';
}

export function deriveMotif(it, sub) {
  const t = `${it.title_en}`.toLowerCase();
  if (sub === 'fragrance') return 'bottle';
  if (/lipstick|lip tint|gloss/.test(t)) return 'lipstick';
  if (/powder|blush|cloud paint/.test(t)) return 'compact';
  if (/cream|crème|mask|balm/.test(t) && sub !== 'body') return 'jar';
  return 'tube';
}

function buildData() {
  const cat = JSON.parse(readFileSync(join(ROOT, 'data/catalog.json'), 'utf8'));
  const items = cat.items.filter((i) => i.bv === true && (i.cat === 'cosmetics' || i.cat === 'perfume')).map((src) => {
    const sub = deriveSub(src);
    const full = { ...src, sub, motif: deriveMotif(src, sub), desc_ru: cleanDesc(src.desc_ru, 'ru'), desc_en: cleanDesc(src.desc_en, 'en') };
    const out = {};
    for (const k of ALLOWED_FIELDS) if (k in full) out[k] = full[k];
    return out;
  });
  // D24: стоп-листов нет. Beauty Vibe показывает разделы cosmetics и perfume; подарочные карты
  // (Apple Gift Card, карты магазинов США) и товары Meta живут в каталоге RUUSA с пометкой * (п. 11.3, 11.4, 9.3).
  const data = {
    version: cat.version,
    origin: 'demo',
    fx: { usd_rub: cat.fx.usd_rub, effective_date: cat.fx.effective_date, source: 'bundled' },
    subs: SUBS,
    items,
  };
  writeFileSync(join(ROOT, 'data/beauty.json'), JSON.stringify(data, null, 1) + '\n');
  return data;
}

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; }

// ---------- SVG placeholders ----------
function motifSvg(motif, fill, deep, ink, v) {
  const o = `stroke="${ink}" stroke-width="3" stroke-linejoin="round"`;
  switch (motif) {
    case 'bottle': {
      const w = 110 + (v % 30), h = 120 + (v % 40), x = 200 - w / 2, y = 290 - h;
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${14 + (v % 12)}" fill="${fill}" ${o}/>` +
        `<rect x="${x + 14}" y="${y + 16}" width="${w - 28}" height="${h - 32}" rx="8" fill="#ffffff" fill-opacity=".35"/>` +
        `<rect x="186" y="${y - 22}" width="28" height="22" fill="${deep}" ${o}/>` +
        `<rect x="${172 - (v % 8)}" y="${y - 66}" width="${56 + 2 * (v % 8)}" height="44" rx="${v % 2 ? 22 : 6}" fill="${deep}" ${o}/>`;
    }
    case 'compact':
      return `<ellipse cx="200" cy="250" rx="96" ry="34" fill="${deep}" ${o}/>` +
        `<rect x="104" y="214" width="192" height="36" fill="${deep}" stroke="none"/>` +
        `<ellipse cx="200" cy="214" rx="96" ry="34" fill="${fill}" ${o}/>` +
        `<ellipse cx="200" cy="214" rx="60" ry="20" fill="#ffffff" fill-opacity=".45"/>` +
        `<path d="M104 214 V250 M296 214 V250" ${o} fill="none"/>`;
    case 'jar':
      return `<rect x="120" y="190" width="160" height="100" rx="18" fill="${fill}" ${o}/>` +
        `<rect x="112" y="156" width="176" height="40" rx="10" fill="${deep}" ${o}/>` +
        `<rect x="140" y="222" width="120" height="40" rx="6" fill="#ffffff" fill-opacity=".4"/>`;
    case 'lipstick':
      return `<rect x="160" y="210" width="80" height="80" rx="6" fill="${deep}" ${o}/>` +
        `<rect x="168" y="176" width="64" height="34" fill="#E9D8B4" ${o}/>` +
        `<path d="M176 176 V120 L224 ${96 + (v % 20)} V176 Z" fill="${fill}" ${o}/>`;
    default: // tube
      return `<path d="M150 ${88 + (v % 20)} H250 L238 250 H162 Z" fill="${fill}" ${o}/>` +
        `<rect x="164" y="250" width="72" height="40" rx="6" fill="${deep}" ${o}/>` +
        `<rect x="168" y="140" width="64" height="60" rx="4" fill="#ffffff" fill-opacity=".4"/>`;
  }
}

function productSvg(it) {
  const hue = Number.isInteger(it.hue) ? it.hue : hashStr(it.slug) % 360;
  const v = hashStr(it.slug);
  const bg = `hsl(${hue} 45% 93%)`, fill = `hsl(${hue} 42% 74%)`, deep = `hsl(${hue} 30% 52%)`, ink = '#3B1F2B';
  const brand = esc(it.brand);
  const fs = it.brand.length > 20 ? 18 : it.brand.length > 14 ? 21 : 24;
  const set = it.bundle_qty > 1 ? `<text x="352" y="268" text-anchor="end" font-family="Georgia, 'Times New Roman', serif" font-size="30" fill="${ink}">×${it.bundle_qty}</text>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img" aria-label="${brand}">` +
    `<rect width="400" height="400" fill="${bg}"/>` +
    `<circle cx="${80 + (v % 240)}" cy="${70 + (v % 60)}" r="${60 + (v % 50)}" fill="#F1D3D3" fill-opacity=".55"/>` +
    `<rect x="0" y="290" width="400" height="14" fill="#E9D8B4"/><rect x="0" y="304" width="400" height="4" fill="#A9B8A0"/>` +
    motifSvg(it.motif, fill, deep, ink, v) + set +
    `<text x="200" y="350" text-anchor="middle" font-family="-apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="${fs}" font-weight="600" letter-spacing="1" fill="${ink}">${brand}</text>` +
    `</svg>\n`;
}

function buildImages(data) {
  const dir = join(ROOT, 'assets/img/p');
  mkdirSync(dir, { recursive: true });
  const keep = new Set(data.items.map((i) => `${i.slug}.svg`));
  for (const f of readdirSync(dir)) if (!keep.has(f)) unlinkSync(join(dir, f));
  for (const it of data.items) writeFileSync(join(dir, `${it.slug}.svg`), productSvg(it));
}

// ---------- page chrome ----------
const PAGES = ['index', 'shop', 'product', 'edits', 'how', 'gift', 'calc', 'track', 'compare', 'faq', 'legal', 'favorites'];
const NAV = ['shop', 'edits', 'how', 'gift', 'calc', 'track', 'faq', 'favorites'];

// Хост бэкенда — одна константа SERVICE_ORIGIN в assets/js/config.js; сборка и CSP берут его оттуда.
export const API_ORIGIN = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '../assets/js/config.js'), 'utf8').match(/^export const SERVICE_ORIGIN = '(https:\/\/[a-z0-9.-]+)';/m)[1];
export const TG_BOT = 'https://t.me/beautyvibeshopbot';
export const TG_CHANNEL = 'https://t.me/beautivib';
export const TG_RUUSA_CHANNEL = 'https://t.me/ruusashop';
export const TG_GROUP = 'https://t.me/ruusagroup';
export const HUB = 'https://agi2027.github.io/';
// «Написать менеджеру» — единая ссылка на бот Beauty Vibe (сессия 1216).
export const TG_MANAGER = 'https://t.me/beautyvibeshopbot?start=site_beauty_lead';
// UTM для ссылок на другие сайты: utm_source=beauty&utm_medium=<cta>&utm_campaign=session1216
export const utm = (url, medium) => `${url}${url.includes('?') ? '&' : '?'}utm_source=beauty&utm_medium=${encodeURIComponent(medium)}&utm_campaign=session1216`;
const mgrBtn = (lang, cls = 'btn btn-tg') => `<a class="${cls}" href="${TG_MANAGER}" data-mgr>${esc(S[lang].tg.write)}</a>`;
export const OG_IMAGE = 'assets/img/og-cover.png';
export const tgStart = (param) => `${TG_BOT}?start=${encodeURIComponent(param)}`;
export const pageSource = (page) => `bv_${page === 'index' ? 'home' : page}`;

// Маркеры «*N» в клиентском слое не показываются; полные сноски — только на legal.html.
const plain = (text) => esc(String(text).replace(/\s*\*\d{1,2}\b/g, ''));

export const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' " + API_ORIGIN + "; font-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'self'";

function ruusaUrl(lang, page, medium = 'link') { return utm(RUUSA + (lang === 'en' ? 'en/' : '') + page, medium); }
export function pageUrl(lang, page) { return SITE + (lang === 'en' ? 'en/' : '') + (page === 'index' ? '' : `${page}.html`); }

function managerBlock(lang, page, base = '') {
  const t = S[lang];
  return `<div class="manager-note"><p><strong>${esc(t.manager)}</strong></p><p class="manager-actions"><a class="btn btn-cta" href="${base}#lead" data-lead-open>${esc(t.lead.title)}</a> <button type="button" class="btn btn-ghost" data-chat-open>${esc(t.lead.chat)}</button> ${mgrBtn(lang)}</p></div>`;
}

function leadForm(lang, page, opts = {}) {
  const t = S[lang];
  const L = t.lead;
  const src = pageSource(page);
  return `<section class="lead-section band" id="lead" aria-labelledby="h-lead">
<h2 id="h-lead">${esc(opts.title || L.title)}</h2>
<p>${esc(L.intro)}</p>
<form class="lead-form" id="lead-form" data-lead-form data-source="${src}"${opts.category ? ` data-category="${opts.category}"` : ''} action="#lead" method="post" novalidate>
<input type="hidden" name="product_slug" value="">
<input type="hidden" name="price_usd" value="">
<input type="hidden" name="category" value="${opts.category || ''}">
<p class="lead-product" data-lead-product hidden></p>
<div class="field"><label for="l-what">${esc(L.what)}</label><textarea id="l-what" name="what" rows="3" minlength="3" maxlength="1000" required aria-required="true" placeholder="${esc(opts.whatPh || L.whatPh)}" aria-describedby="l-msg"></textarea></div>
<fieldset class="field contact-field" name="contacts" aria-describedby="l-contacts-hint l-msg"><legend>${esc(L.method)} <span class="req" aria-hidden="true">*</span></legend>
<p class="sub-label" id="l-contacts-hint">${esc(L.methodHint)}</p>
<div class="contact-grid">
<div><label for="l-channel">${esc(L.channel)}</label><select id="l-channel" name="channel"><option value="telegram">${esc(L.tg)}</option><option value="whatsapp">${esc(L.wa)}</option><option value="max">${esc(L.max)}</option><option value="phone">${esc(L.phone)}</option></select></div>
<div><label for="l-contact">${esc(L.contact)}</label><input id="l-contact" name="contact" type="text" maxlength="64" autocomplete="off" spellcheck="false" required aria-required="true" placeholder="${esc(L.contactPh)}"></div>
</div>
</fieldset>
<div class="field"><label for="l-name">${esc(L.name)}</label><input id="l-name" name="name" type="text" maxlength="60" autocomplete="given-name"></div>
<div class="hp" aria-hidden="true"><label for="l-website">${esc(L.honeypot)}</label><input id="l-website" name="website" type="text" tabindex="-1" autocomplete="off" value=""></div>
<p class="form-msg" id="l-msg" data-lead-msg role="alert" hidden></p>
<p class="form-actions"><button class="btn btn-cta" type="submit" data-lead-submit>${esc(L.submit)}</button> <button type="button" class="btn btn-ghost" data-chat-open>${esc(L.chat)}</button> ${mgrBtn(lang)}</p>
<p class="consent-note">${esc(L.privacy)} <span aria-hidden="true">✅</span></p>
<p class="small muted lead-fn">${esc(L.leadFn)}</p>
</form>
<div class="lead-success" data-lead-success hidden tabindex="-1"></div>
</section>`;
}

function footer(lang, page, base) {
  const t = S[lang];
  return `<footer class="site-footer">
<div class="wrap">
<div class="footer-grid">
<div>
<p class="footer-logo">Beauty Vibe</p>
<p class="footer-about">${esc(t.footerAbout)}</p>
</div>
<nav class="footer-nav" aria-label="${esc(t.footerNav)}">
<ul>
<li><a href="${base}legal.html">${esc(t.nav.legal)}</a></li>
<li><a href="${base}faq.html">${esc(t.nav.faq)}</a></li>
<li><a href="${base}how.html">${esc(t.nav.how)}</a></li>
<li><a href="${base}track.html">${esc(t.nav.track)}</a></li>
<li><a href="${base}calc.html">${esc(t.nav.calc)}</a></li>
<li><a href="${base}compare.html">${esc(t.nav.compare)}</a></li>
<li><a href="${ruusaUrl(lang, 'index.html', 'footer')}">${esc(t.ruusa.site)}</a></li>
<li><a href="${utm(HUB, 'footer')}">${esc(t.ruusa.hub)}</a></li>
</ul>
</nav>
<nav class="footer-tg" aria-label="${esc(t.tg.title)}">
<p class="footer-h">${esc(t.tg.title)}</p>
<ul>
<li><a href="${TG_CHANNEL}">${esc(t.tg.channel)} · @beautivib</a></li>
<li><a href="${TG_RUUSA_CHANNEL}">${esc(t.tg.channelRu)} · @ruusashop</a></li>
<li><a href="${TG_GROUP}">${esc(t.tg.group)} · @ruusagroup</a></li>
<li><a href="${TG_MANAGER}">${esc(t.tg.bot)} · @beautyvibeshopbot</a></li>
</ul>
</nav>
</div>
<section class="footer-channels" aria-labelledby="h-channels">
<p class="footer-h" id="h-channels">${esc(t.channels.title)}</p>
<p class="footer-about">${esc(t.channels.note)}</p>
<div data-channels="${pageSource(page)}"></div>
</section>
<p class="footer-small">${esc(t.footerSmall)}</p>
</div>
</footer>`;
}

const SITE_VERIFY = '<meta name="google-site-verification" content="t4rqd8su1_i8IIQq07QUH1QCUPhUZCHlAaZtC27Poxg" />\n<meta name="yandex-verification" content="e0171ae09e9485e3" />\n';
function jsonLd(lang) {
  const data = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Organization', '@id': RUUSA + '#org', name: 'RUUSA', url: RUUSA, sameAs: [TG_BOT, TG_CHANNEL, TG_RUUSA_CHANNEL, TG_GROUP] },
    { '@type': 'WebSite', '@id': SITE + '#website', name: 'Beauty Vibe', alternateName: 'Beauty Vibe × RUUSA', url: pageUrl(lang, 'index'),
      inLanguage: lang === 'en' ? 'en-US' : 'ru', publisher: { '@id': RUUSA + '#org' } },
  ] };
  return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;
}

const ldTag = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>\n`;
// BreadcrumbList: [[название, файл], …] начиная с главной.
function crumbsLd(lang, list) {
  return ldTag({ '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: list.map(([name, file], i) => ({ '@type': 'ListItem', position: i + 1, name, item: pageUrl(lang, file) })) });
}
export const itemFile = (it) => `item-${it.slug}`;

function seoHead(lang, page, title, desc) {
  const url = pageUrl(lang, page);
  const ru = pageUrl('ru', page), en = pageUrl('en', page);
  const full = `${title} — Beauty Vibe`;
  return `<link rel="canonical" href="${url}">
<link rel="alternate" hreflang="ru" href="${ru}">
<link rel="alternate" hreflang="en-US" href="${en}">
<link rel="alternate" hreflang="x-default" href="${ru}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Beauty Vibe">
<meta property="og:locale" content="${lang === 'en' ? 'en_US' : 'ru_RU'}">
<meta property="og:title" content="${esc(full)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}${OG_IMAGE}">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Beauty Vibe × RUUSA">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(full)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${SITE}${OG_IMAGE}">`;
}

function layout({ lang, page, title, desc, body, lead = {}, file = page, ld = '' }) {
  const t = S[lang];
  const base = lang === 'en' ? '../' : '';
  const other = lang === 'en' ? `../${file}.html` : `en/${file}.html`;
  const nav = NAV.map((p) => `<li><a href="${p}.html"${p === page ? ' aria-current="page"' : ''}>${esc(t.nav[p])}</a></li>`).join('');
  const src = pageSource(page);
  return `<!doctype html>
<html lang="${lang === 'en' ? 'en-US' : 'ru'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(title)} — Beauty Vibe</title>
<meta name="description" content="${esc(desc)}">
${seoHead(lang, file, title, desc)}
${page === 'index' ? SITE_VERIFY + jsonLd(lang) : ''}${ld}<meta name="theme-color" content="#FBF4EF">
<link rel="manifest" href="${base}manifest.webmanifest">
<link rel="apple-touch-icon" href="${base}assets/img/icon-180.png">
<link rel="icon" href="${base}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}assets/css/site.css">
<link rel="stylesheet" href="${base}assets/css/chat.css">
<script type="module" src="${base}assets/js/app.js"></script>
</head>
<body data-page="${page}" data-base="${base}" data-source="${src}">
<a class="skip" href="#main">${esc(t.skip)}</a>
<header class="site-header">
<div class="wrap header-row">
<a class="logo" href="index.html"><span class="logo-word">Beauty Vibe</span></a>
<a class="seal" href="${ruusaUrl(lang, 'index.html', 'header')}">${esc(t.seal)}</a>
<p class="header-cta"><a class="btn btn-cta btn-sm" href="#lead" data-lead-open>${esc(t.lead.title)}</a> ${mgrBtn(lang, 'btn btn-tg btn-sm')}</p>
<a class="lang-switch" href="${other}" hreflang="${lang === 'en' ? 'ru' : 'en'}" lang="${lang === 'en' ? 'ru' : 'en'}" data-lang-switch>${esc(t.langSwitch)}</a>
</div>
<nav class="wrap main-nav" aria-label="${esc(t.mainNav)}"><ul>${nav}</ul></nav>
</header>
<aside class="partner-strip" aria-label="Beauty Vibe × RUUSA"><span class="wrap">${esc(t.partner)}</span></aside>
<main id="main" tabindex="-1" class="wrap">
${body}
${leadForm(lang, page, lead)}
</main>
${footer(lang, page, '')}
<div class="rc-root" data-ruslan data-channel="site_beauty" data-track-href="track.html" data-lead-href="#lead"></div>
<div class="sticky-cta" data-sticky-cta><a class="btn btn-cta" href="#lead" data-lead-open>${esc(t.lead.title)}</a>${mgrBtn(lang)}</div>
</body>
</html>
`;
}

// ---------- cards ----------
function badges(it, lang) {
  const t = S[lang];
  const b = [];
  if (it.not_in_trunk) b.push(`<span class="badge">${esc(t.badge.special)}</span>`);
  else if (it.golden_zone) b.push(`<span class="badge badge-gold">${esc(t.badge.golden)}</span>`);
  if (it.bundle_qty > 1) b.push(`<span class="badge">${esc(t.badge.set)} ×${it.bundle_qty}</span>`);
  if (!it.liquid_ml) b.push(`<span class="badge badge-sage">${esc(t.badge.solid)}</span>`);
  if (it.tags.includes('not-in-ru-retail')) b.push(`<span class="badge">${esc(t.badge.usOnly)}</span>`);
  return b.join(' ');
}

function orderButtons(it, lang, title) {
  const t = S[lang];
  return `<a class="btn btn-cta" href="#lead" data-order="${esc(it.slug)}" data-title="${esc(`${it.brand} ${title}`)}" data-usd="${it.price_usd_ref}" data-cat="${it.cat}">${esc(t.order)}<span class="sr-only"> — ${esc(title)}</span></a> <a class="btn btn-tg btn-sm" href="${tgStart(`prod_${it.slug}`)}">${esc(t.orderTg)}<span class="sr-only"> — ${esc(title)}</span></a>`;
}

function card(it, lang, data, level = 3, extraAttr = '') {
  const t = S[lang];
  const base = lang === 'en' ? '../' : '';
  const fx = data.fx.usd_rub;
  const q = quote(it.price_usd_ref, fx, it.markup_pct);
  const title = it[`title_${lang}`];
  const search = `${it.brand} ${it.title_ru} ${it.title_en}`.toLowerCase().replace(/ё/g, 'е');
  return `<li class="card" data-slug="${esc(it.slug)}" data-sub="${it.sub}" data-brand="${esc(it.brand)}" data-usd="${it.price_usd_ref}" data-markup="${it.markup_pct}" data-trunk="${it.trunk_score}" data-golden="${it.golden_zone && !it.not_in_trunk ? 1 : 0}" data-liquid="${it.liquid_ml || 0}" data-set="${it.bundle_qty > 1 ? 1 : 0}" data-search="${esc(search)}"${extraAttr}>
<article class="card-inner">
<a class="card-link" href="${itemFile(it)}.html">
<img src="${base}assets/img/p/${esc(it.slug)}.svg" alt="" width="400" height="400" loading="lazy" decoding="async">
<span class="card-brand">${esc(it.brand)}</span>
<h${level} class="card-title">${esc(title)}</h${level}>
</a>
<p class="card-badges">${badges(it, lang)}</p>
<p class="card-price"><span class="price-from">${esc(t.from)}</span> <span class="price-main" data-q="goods" data-fmt="approx">${fmtRubApprox(q.goodsK, lang)}</span> <span class="price-note">${esc(t.estimate)}</span></p>
<p class="card-split">${esc(fmtUsd(it.price_usd_ref, lang))} ${esc(t.inUs)} · ${esc(t.prepayShort)} <span data-q="prepay" data-fmt="approx">${fmtRubApprox(q.prepayK, lang)}</span></p>
<p class="card-excl">${esc(t.deliveryShort)}</p>
<div class="card-actions">${orderButtons(it, lang, title)}</div>
</article>
</li>`;
}

function cardList(items, lang, data, level = 3, cls = 'cards') {
  return `<ul class="${cls}" role="list">\n${items.map((it) => card(it, lang, data, level)).join('\n')}\n</ul>`;
}

function fxStatus(lang, data) {
  const t = S[lang];
  const fx4 = parseFx(data.fx.usd_rub);
  const txt = t.fxSaved.replace('{fx}', fmtFx(fx4, lang)).replace('{date}', fmtDate(data.fx.effective_date, lang));
  return `<p class="fx-status" data-fx-status role="status" aria-live="polite">${esc(txt)}</p>`;
}

// ---------- pages ----------
function editItems(data, id) {
  const e = EDITS.find((x) => x.id === id);
  let list = data.items.filter((it) => e.match(it));
  if (e.sort) list = list.sort(e.sort);
  if (e.limit) list = list.slice(0, e.limit);
  return list;
}

function pageIndex(lang, data) {
  const t = S[lang];
  const p = t.index;
  const subs = SUBS.map((s) => {
    const n = data.items.filter((i) => i.sub === s.id).length;
    return `<li><a class="sub-tile sub-${s.id}" href="shop.html?sub=${s.id}"><span class="sub-name">${esc(s[lang])}</span> <span class="sub-count">${esc(t.countItems(n))}</span></a></li>`;
  }).join('\n');
  const edits = EDITS.map((e) => `<li class="edit-teaser"><h3><a href="edits.html#${e.id}">${esc(e[lang].title)}</a></h3><p>${esc(e[lang].teaser)}</p><p class="muted">${esc(t.countItems(editItems(data, e.id).length))}</p></li>`).join('\n');
  const featured = ['mfk-br540-70', 'rare-beauty-blush-set', 'la-mer-creme-30', 'rhode-peptide-lip-tint-set'].map((s) => data.items.find((i) => i.slug === s)).filter(Boolean);
  const ex = data.items.find((i) => i.slug === 'la-mer-creme-30');
  const q = quote(ex.price_usd_ref, data.fx.usd_rub, ex.markup_pct);
  const exAttr = `data-usd="${ex.price_usd_ref}" data-markup="${ex.markup_pct}"`;
  const body = `
<section class="hero" aria-labelledby="h1">
<div class="hero-text">
<p class="eyebrow">${esc(p.eyebrow)}</p>
<h1 id="h1">${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<p class="hero-cta"><a class="btn btn-cta btn-lg" href="#lead" data-lead-open>${esc(t.lead.title)}</a> ${mgrBtn(lang, 'btn btn-tg btn-lg')}</p>
<ul class="benefits">${p.benefits.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<p class="seal-line"><a class="btn btn-ghost" href="shop.html">${esc(p.ctaShop)}</a> <span class="muted">${esc(p.sealNote)}</span></p>
</div>
<img class="hero-art" src="${lang === 'en' ? '../' : ''}assets/img/hero-shelf.svg" alt="" width="520" height="420">
</section>

<section class="band" aria-labelledby="h-link-calc">
<h2 id="h-link-calc">${esc(t.calc.linkLabel)}</h2>
<form class="tool-form" data-link-calc novalidate>
<div class="field"><label for="lc-url">${esc(t.calc.url)}</label><input id="lc-url" name="url" type="url" inputmode="url" maxlength="500" autocomplete="off" spellcheck="false" placeholder="https://www.sephora.com/…" aria-describedby="lc-h"></div>
<p class="sub-label" id="lc-h" data-link-hint role="status" aria-live="polite">${esc(t.calc.linkHint)}</p>
<p class="form-actions"><button class="btn btn-cta" type="submit">${esc(t.calc.linkBtn)}</button></p>
</form>
</section>

<section aria-labelledby="h-subs">
<h2 id="h-subs">${esc(p.subsTitle)}</h2>
<ul class="sub-tiles" role="list">
${subs}
</ul>
</section>

<section aria-labelledby="h-feat">
<h2 id="h-feat">${esc(p.featTitle)}</h2>
${fxStatus(lang, data)}
${cardList(featured, lang, data, 3)}
</section>

<section aria-labelledby="h-edits" class="band">
<h2 id="h-edits">${esc(p.editsTitle)}</h2>
<p>${esc(p.editsLead)}</p>
<ul class="edit-teasers" role="list">
${edits}
</ul>
<p><a href="edits.html">${esc(p.editsAll)}</a></p>
</section>

<section aria-labelledby="h-price">
<h2 id="h-price">${esc(p.priceTitle)}</h2>
<p>${esc(p.priceLead)}</p>
<dl class="price-split" data-quote-block ${exAttr}>
<div><dt>${esc(t.split.goodsUs)}</dt><dd>${esc(fmtUsd(ex.price_usd_ref, lang))} → <span data-q="usdrub" data-fmt="approx">${fmtRubApprox(q.usdInRubK, lang)}</span></dd></div>
<div><dt>${esc(t.split.work.replace('{m}', ex.markup_pct))}</dt><dd><span data-q="work" data-fmt="approx">${fmtRubApprox(q.workK, lang)}</span></dd></div>
<div class="split-total"><dt>${esc(t.split.total)}</dt><dd><span data-q="goods" data-fmt="approx">${fmtRubApprox(q.goodsK, lang)}</span></dd></div>
<div><dt>${esc(t.split.prepay)}</dt><dd><span data-q="prepay" data-fmt="approx">${fmtRubApprox(q.prepayK, lang)}</span></dd></div>
</dl>
<p class="muted">${esc(p.priceExample.replace('{title}', `${ex.brand} ${ex['title_' + lang]}`))}</p>
</section>

<section aria-labelledby="h-pay" class="band">
<h2 id="h-pay">${esc(p.payTitle)}</h2>
<ul class="ticks">${p.pay.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<p><a href="legal.html">${esc(t.nav.legal)}</a></p>
</section>

<section aria-labelledby="h-ruusa">
<h2 id="h-ruusa">${esc(p.ruusaTitle)}</h2>
<p>${esc(p.ruusaLead)}</p>
<ul class="link-row" role="list">
<li><a class="btn btn-ghost" href="${ruusaUrl(lang, 'delivery.html')}">${esc(t.ruusa.delivery)}</a></li>
<li><a class="btn btn-ghost" href="${ruusaUrl(lang, 'track.html')}">${esc(t.ruusa.track)}</a></li>
</ul>
</section>`;
  return layout({ lang, page: 'index', title: p.title, desc: p.desc, body });
}

function pageShop(lang, data) {
  const t = S[lang];
  const p = t.shop;
  const ld = crumbsLd(lang, [[t.nav.home, 'index'], [t.nav.shop, 'shop']]);
  const brands = [...new Set(data.items.map((i) => i.brand))].sort((a, b) => a.localeCompare(b, 'en'));
  const sorted = [...data.items].sort((a, b) => b.trunk_score - a.trunk_score || a.slug.localeCompare(b.slug));
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="shop-layout">
<details class="filters-wrap" id="filters-wrap">
<summary class="filters-summary">${esc(p.filters)}</summary>
<form class="filters" id="filters" action="shop.html" method="get" role="search" aria-label="${esc(p.filters)}">
<div class="field"><label for="f-q">${esc(p.q)}</label><input id="f-q" name="q" type="search" autocomplete="off" spellcheck="false"></div>
<div class="field"><label for="f-sub">${esc(p.sub)}</label><select id="f-sub" name="sub"><option value="">${esc(p.all)}</option>${SUBS.map((s) => `<option value="${s.id}">${esc(s[lang])}</option>`).join('')}</select></div>
<div class="field"><label for="f-brand">${esc(p.brand)}</label><select id="f-brand" name="brand"><option value="">${esc(p.allBrands)}</option>${brands.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select></div>
<fieldset class="field price-range"><legend>${esc(p.price)}</legend>
<div class="range-row"><label for="f-min">${esc(p.from)}</label><input id="f-min" name="min" type="number" inputmode="numeric" min="0" max="10000" step="1"><label for="f-max">${esc(p.to)}</label><input id="f-max" name="max" type="number" inputmode="numeric" min="0" max="10000" step="1"></div>
</fieldset>
<fieldset class="field checks"><legend>${esc(p.flags)}</legend>
<div class="check"><input id="f-golden" name="golden" type="checkbox" value="1"><label for="f-golden">${esc(p.golden)}</label></div>
<div class="check"><input id="f-noliquid" name="noliquid" type="checkbox" value="1"><label for="f-noliquid">${esc(p.solid)}</label></div>
<div class="check"><input id="f-sets" name="sets" type="checkbox" value="1"><label for="f-sets">${esc(p.sets)}</label></div>
</fieldset>
<div class="field"><label for="f-sort">${esc(p.sort)}</label><select id="f-sort" name="sort"><option value="trunk">${esc(p.sortTrunk)}</option><option value="price-asc">${esc(p.sortPriceAsc)}</option><option value="price-desc">${esc(p.sortPriceDesc)}</option></select></div>
<p class="form-actions"><button class="btn btn-cta" type="submit">${esc(p.apply)}</button> <button class="btn btn-ghost" type="reset" id="f-reset">${esc(p.reset)}</button></p>
</form>
</details>
<section class="results" aria-labelledby="h-results">
<h2 id="h-results" class="h-small">${esc(p.results)}</h2>
<p id="shop-count" class="count" role="status" aria-live="polite">${esc(p.count(data.items.length, data.items.length))}</p>
${fxStatus(lang, data)}
<noscript><p class="notice">${esc(p.noscript)}</p></noscript>
${cardList(sorted, lang, data, 3, 'cards')}
<p id="shop-empty" class="notice" hidden>${esc(p.empty)} <a href="#lead" data-lead-open>${esc(t.lead.title)}</a></p>
</section>
</div>`;
  return layout({ lang, page: 'shop', title: p.title, desc: p.desc, body, ld });
}

function pageProduct(lang, data) {
  const t = S[lang];
  const p = t.product;
  const body = `
<nav class="crumbs" aria-label="${esc(p.crumbs)}"><ol><li><a href="index.html">${esc(t.nav.home)}</a></li><li><a href="shop.html">${esc(t.nav.shop)}</a></li><li aria-current="page" id="crumb-cur">${esc(p.h1)}</li></ol></nav>
<h1 id="p-title">${esc(p.h1)}</h1>
<noscript><p class="notice">${esc(p.noscript)} <a href="shop.html">${esc(t.nav.shop)}</a></p></noscript>
<div id="product-root" data-product-root></div>
${fxStatus(lang, data)}`;
  return layout({ lang, page: 'product', title: p.title, desc: p.desc, body });
}

// Статическая карточка товара item-<slug>.html (SEO): заголовок, фото, описание, ориентир цены, JSON-LD Product + BreadcrumbList.
// assets/js/app.js (initProduct) дорисовывает разбивку цены по курсу, характеристики и избранное.
function pageItem(lang, data, it) {
  const t = S[lang];
  const p = t.product;
  const base = lang === 'en' ? '../' : '';
  const title = it[`title_${lang}`];
  const desc = it[`desc_${lang}`];
  const q = quote(it.price_usd_ref, data.fx.usd_rub, it.markup_pct);
  const approx = fmtRubApprox(q.goodsK, lang);
  const rub = Math.round(Number(q.goodsK) / 100);
  const metaDesc = lang === 'en'
    ? `${it.brand} ${title}. ${desc} Estimated ${approx.replace(/\u00a0/g, ' ')} — bought in the U.S. for your order with RUUSA.`
    : `${it.brand} ${title}. ${desc} Ориентир ${approx.replace(/\u00a0/g, ' ')} — выкупим в США под ваш заказ вместе с RUUSA.`;
  const file = itemFile(it);
  const url = pageUrl(lang, file);
  const ld = crumbsLd(lang, [[t.nav.home, 'index'], [t.nav.shop, 'shop'], [title, file]]) + ldTag({
    '@context': 'https://schema.org', '@type': 'Product', name: `${it.brand} ${title}`, sku: it.slug, description: desc,
    image: [`${SITE}${OG_IMAGE}`], brand: { '@type': 'Brand', name: it.brand }, url,
    offers: { '@type': 'Offer', url, priceCurrency: 'RUB', price: rub, availability: 'https://schema.org/PreOrder',
      itemCondition: 'https://schema.org/NewCondition', description: lang === 'en' ? 'Estimate; exact price on request' : 'Ориентир; точная цена — по запросу',
      seller: { '@type': 'Organization', name: 'RUUSA', url: RUUSA } },
  });
  const body = `
<nav class="crumbs" aria-label="${esc(p.crumbs)}"><ol><li><a href="index.html">${esc(t.nav.home)}</a></li><li><a href="shop.html">${esc(t.nav.shop)}</a></li><li aria-current="page" id="crumb-cur">${esc(title)}</li></ol></nav>
<h1 id="p-title">${esc(title)}</h1>
<div id="product-root" data-product-root data-slug="${esc(it.slug)}">
<article class="product">
<div class="product-media"><img src="${base}assets/img/p/${esc(it.slug)}.svg" alt="" width="400" height="400" decoding="async" fetchpriority="high"></div>
<div class="product-info">
<p class="product-brand">${esc(it.brand)}</p>
<p class="card-badges">${badges(it, lang)}</p>
<p class="product-desc">${esc(desc)}</p>
<p class="card-price"><span class="price-from">${esc(t.from)}</span> <span class="price-main" data-q="goods" data-fmt="approx">${approx}</span> <span class="price-note">${esc(t.estimate)}</span></p>
<div class="product-actions">${orderButtons(it, lang, title)}</div>
<p class="product-extra"><button type="button" class="btn btn-ghost btn-sm" data-chat-open data-chat-text="${esc(`${it.brand} ${title}`)}">${esc(t.ask)}</button> <button type="button" class="btn btn-ghost btn-sm" data-share data-share-title="${esc(`${it.brand} ${title}`)}">${esc(t.share)}</button></p>
</div>
</article>
</div>
${fxStatus(lang, data)}`;
  return layout({ lang, page: 'product', file, title: `${it.brand} ${title}`, desc: metaDesc, body, ld });
}

function pageEdits(lang, data) {
  const t = S[lang];
  const p = t.edits;
  const toc = EDITS.map((e) => `<li><a href="#${e.id}">${esc(e[lang].title)}</a></li>`).join('');
  const secs = EDITS.map((e) => `
<section class="edit" id="${e.id}" aria-labelledby="h-${e.id}">
<h2 id="h-${e.id}">${esc(e[lang].title)}</h2>
<p class="edit-intro" data-intro>${plain(e[lang].intro)}</p>
${cardList(editItems(data, e.id), lang, data, 3)}
</section>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<nav aria-label="${esc(p.toc)}" class="toc"><ul>${toc}</ul></nav>
${fxStatus(lang, data)}
${secs}`;
  return layout({ lang, page: 'edits', title: p.title, desc: p.lead, body });
}

function pageHow(lang, data) {
  void data;
  const t = S[lang];
  const p = t.how;
  const steps = p.steps.map((s) => `<li><h3>${esc(s.h)}</h3><p>${esc(s.p)}</p>${s.pay ? `<p class="small muted">${esc(t.askManager)}</p>` : ''}${s.lead ? `<p><a class="btn btn-cta btn-sm" href="#lead" data-lead-open>${esc(t.lead.title)}</a> ${mgrBtn(lang, 'btn btn-tg btn-sm')}</p>` : ''}${s.link ? `<p><a href="${ruusaUrl(lang, s.link, 'how')}">${esc(s.linkText)}</a></p>` : ''}</li>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<h2 class="sr-only">${lang === 'en' ? 'Steps' : 'Шаги'}</h2>
<ol class="steps">
${steps}
</ol>
<section class="band" aria-labelledby="h-partner" id="partner">
<h2 id="h-partner">${esc(p.partnerTitle)}</h2>
${p.partner.map((x) => `<p>${esc(x)}</p>`).join('\n')}
</section>
<section aria-labelledby="h-timing">
<h2 id="h-timing">${esc(p.timingTitle)}</h2>
${managerBlock(lang, 'how')}
</section>
<section aria-labelledby="h-formula" class="band">
<h2 id="h-formula">${esc(p.formulaTitle)}</h2>
<p class="formula">${esc(p.formula)}</p>
<p>${esc(t.deliveryShort)}</p>
</section>`;
  return layout({ lang, page: 'how', title: p.title, desc: p.desc, body });
}

function pageGift(lang, data) {
  void data;
  const t = S[lang];
  const p = t.gift;
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="gift-card-art" aria-hidden="true"><span class="gc-brand">Beauty Vibe × RUUSA</span><span class="gc-code">BV-GIFT</span></div>
${p.body.map((x) => `<p>${esc(x)}</p>`).join('\n')}
<p><a class="btn btn-cta" href="#lead" data-lead-open>${esc(p.formTitle)}</a> <a class="btn btn-ghost" href="${ruusaUrl(lang, 'gift-cards.html')}">${esc(p.cta)}</a></p>
<p>${esc(p.cards)} <a href="${ruusaUrl(lang, 'catalog/gift-cards/')}">${esc(p.cardsCta)}</a></p>
<p class="small muted gift-fn">${esc(p.cardsFn)}</p>
<section aria-labelledby="h-gift-sets" class="band">
<h2 id="h-gift-sets">${esc(p.setsTitle)}</h2>
<p>${esc(p.setsLead)}</p>
<p><a href="edits.html#holiday-sets">${esc(p.setsLink)}</a></p>
</section>`;
  return layout({ lang, page: 'gift', title: p.title, desc: p.desc, body, lead: { title: p.formTitle, whatPh: p.whatPh, category: 'gift-cards' } });
}

function pageFaq(lang, data) {
  void data;
  const t = S[lang];
  const p = t.faq;
  const groups = FAQ.map((g) => `
<section aria-labelledby="h-${g.id}">
<h2 id="h-${g.id}">${esc(g[lang].title)}</h2>
${g.items.map((q, i) => {
    const x = q[lang];
    const ans = x.a.map((a) => `<p>${esc(a)}</p>`).join('') + (x.fn ? `<p class="small muted faq-fn">${esc(x.fn)}</p>` : '') + (x.consent ? `<p><a href="legal.html#pd">${esc(t.legal.consentTitle)}</a></p>` : '') + (x.manager ? managerBlock(lang, 'faq') : '');
    return `<details class="faq-item" id="${g.id}-${i + 1}"><summary>${esc(x.q)}</summary>${ans}</details>`;
  }).join('\n')}
</section>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<div class="field faq-search"><label for="faq-q">${esc(t.faqSearch.label)}</label><input id="faq-q" type="search" maxlength="80" autocomplete="off" placeholder="${esc(t.faqSearch.ph)}" data-faq-search aria-describedby="faq-count"></div>
<p class="count" id="faq-count" role="status" aria-live="polite" data-faq-count></p>
<p class="notice" data-faq-none hidden>${esc(t.faqSearch.none)} <button type="button" class="btn btn-ghost btn-sm" data-chat-open>${esc(t.channels.chat)}</button></p>
${groups}`;
  // Schema.org FAQPage: текст ответа + «уточняйте у менеджера» для вопросов с manager.
  const ld = ldTag({ '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: lang === 'en' ? 'en-US' : 'ru', url: pageUrl(lang, 'faq'),
    mainEntity: FAQ.flatMap((g) => g.items.map((q) => q[lang])).map((x) => ({ '@type': 'Question', name: x.q,
      acceptedAnswer: { '@type': 'Answer', text: [...x.a, x.fn || '', x.manager ? t.manager : ''].filter(Boolean).join(' ') } })) });
  return layout({ lang, page: 'faq', title: p.title, desc: p.desc, body, ld });
}

function pageLegal(lang, data) {
  const t = S[lang];
  const p = t.legal;
  const cid = (n) => `p${n.replace('.', '-')}`;
  const key = Object.entries(LEGAL_NOTES).map(([n, v]) => `<li class="legal-key" id="legal-${cid(n)}"><h3>${esc(v[lang].h)}*</h3><p>${esc(v[lang].p)}</p><p class="small muted">* ${esc(v.ref ? p.seeMany || p.see : p.see)} ${esc(v.ref || n)}</p></li>`).join('\n');
  const all = data.clauses.map((c) => `<li id="${cid(c.n)}"><strong>${esc(p.clause)} ${esc(c.n)}.</strong> ${esc(c[lang])}</li>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<p class="site-mode" data-site-mode>${esc(p.mode)}</p>
<section aria-labelledby="h-terms" id="terms">
<h2 id="h-terms">${esc(p.termsTitle)}</h2>
<ul class="ticks">${p.terms.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<p class="small muted">${esc(p.termsFn)}</p>
</section>
<section aria-labelledby="h-details" id="details">
<h2 id="h-details">${esc(p.detailsTitle)}</h2>
${managerBlock(lang, 'legal')}
</section>
<section aria-labelledby="h-consent" id="pd" class="band">
<h2 id="h-consent">${esc(p.consentTitle)}</h2>
${p.consent.map((x) => `<p>${esc(x)}</p>`).join('\n')}
<p class="small muted">${esc(p.consentFn)}</p>
</section>
<section aria-labelledby="h-key">
<h2 id="h-key">${esc(p.keyTitle)}</h2>
<ul class="legal-keys" role="list">
${key}
</ul>
</section>
<section aria-labelledby="h-all" class="band" id="clauses">
<h2 id="h-all">${esc(p.allTitle)}</h2>
<p>${esc(p.allLead)}</p>
<ul class="legal-all" role="list">
${all}
</ul>
</section>
<section aria-labelledby="h-site">
<h2 id="h-site">${esc(p.siteTitle)}</h2>
<ul class="ticks">${p.site.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<p class="small muted">${esc(p.siteFn)}</p>
</section>`;
  return layout({ lang, page: 'legal', title: p.title, desc: p.desc, body });
}

function pageCalc(lang, data) {
  const t = S[lang];
  const p = t.calc;
  const subs = data.subs.map((x) => {
    const m = data.items.filter((it) => it.sub === x.id).map((it) => it.markup_pct);
    const markup = m.length ? m.sort((a, b) => m.filter((v) => v === b).length - m.filter((v) => v === a).length)[0] : 90;
    return `<option value="${x.id}" data-markup="${markup}">${esc(x[lang])}</option>`;
  }).join('');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
${fxStatus(lang, data)}
<form class="tool-form band" data-calc-form novalidate>
<div class="field"><label for="c-url">${esc(p.url)}</label><input id="c-url" name="url" type="url" inputmode="url" maxlength="500" autocomplete="off" spellcheck="false" placeholder="https://www.sephora.com/…" aria-describedby="c-url-h"><p class="sub-label" id="c-url-h">${esc(p.urlHint)}</p><p class="muted" data-store-hint role="status" aria-live="polite"></p></div>
<div class="field"><label for="c-usd">${esc(p.usd)}</label><input id="c-usd" name="usd" type="number" min="1" max="5000" step="0.01" inputmode="decimal" required aria-describedby="c-err" value="100"></div>
<div class="field"><label for="c-sub">${esc(p.sub)}</label><select id="c-sub" name="sub">${subs}</select></div>
<div class="field"><label for="c-rtype">${esc(p.rtype)}</label><select id="c-rtype" name="rtype">${p.rtypes.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join('')}</select></div>
<div class="field"><label for="c-kg">${esc(p.weight)}</label><input id="c-kg" name="kg" inputmode="decimal" autocomplete="off" value="0.4"></div>
<div class="field"><label for="c-unit">${esc(p.unit)}</label><select id="c-unit" name="unit"><option value="kg">${esc(p.kg)}</option><option value="lb">${esc(p.lb)}</option></select></div>
<p class="form-msg" id="c-err" role="alert" hidden></p>
<p class="form-actions"><button class="btn btn-cta" type="submit">${esc(p.calc)}</button></p>
</form>
<section class="price-box" aria-labelledby="h-calc-out" aria-live="polite" data-calc-out>
<h2 id="h-calc-out">${esc(p.result)}</h2>
<noscript><p>${esc(t.manager)}</p></noscript>
</section>
<section class="price-box" aria-labelledby="h-route-out"><h2 id="h-route-out">${esc(p.route)}</h2><div data-route-out role="status" aria-live="polite"></div></section>
<p class="muted">${esc(p.note)}</p>`;
  return layout({ lang, page: 'calc', title: p.title, desc: p.desc, body });
}

function pageTrack(lang, data) {
  void data;
  const t = S[lang];
  const p = t.track;
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<form class="tool-form band" data-track-form novalidate>
<div class="field"><label for="t-code">${esc(p.code)}</label><input id="t-code" name="code" type="text" maxlength="12" autocomplete="off" spellcheck="false" autocapitalize="characters" placeholder="${esc(p.ph)}" required aria-describedby="t-err"></div>
<p class="form-msg" id="t-err" role="alert" hidden></p>
<p class="form-actions"><button class="btn btn-cta" type="submit">${esc(p.btn)}</button></p>
<p class="count" data-track-recent></p>
</form>
<section class="track-out" aria-live="polite" data-track-out></section>
<section class="band" aria-labelledby="h-flight">
<h2 id="h-flight">${esc(p.flightH)}</h2>
<div data-flight><p>${esc(p.flightFallback)}</p></div>
<p><a href="${ruusaUrl(lang, 'flights.html')}">${esc(p.flightMore)}</a></p>
</section>`;
  return layout({ lang, page: 'track', title: p.title, desc: p.desc, body });
}

function pageCompare(lang, data) {
  void data;
  const t = S[lang];
  const p = t.compare;
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<p class="notice" data-compare-empty>${esc(p.empty)} <a href="shop.html">${esc(t.nav.shop)}</a></p>
<div class="compare-wrap" data-compare-out></div>
<p><button type="button" class="btn btn-ghost" data-compare-clear hidden>${esc(p.clear)}</button></p>`;
  return layout({ lang, page: 'compare', title: p.title, desc: p.desc, body });
}

function pageFavorites(lang, data) {
  const t = S[lang];
  const p = t.favorites;
  const items = [...data.items].sort((a, b) => a.slug.localeCompare(b.slug));
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${esc(p.lead)}</p>
<noscript><p class="notice">${esc(p.noscript)}</p></noscript>
<p id="fav-empty" class="notice" hidden>${esc(p.empty)} <a href="shop.html">${esc(t.nav.shop)}</a></p>
<p id="fav-count" class="count" role="status" aria-live="polite"></p>
${fxStatus(lang, data)}
<ul class="cards" role="list" data-fav-list>
${items.map((it) => card(it, lang, data, 2, ' hidden')).join('\n')}
</ul>
<p><button type="button" class="btn btn-ghost" id="fav-clear" hidden>${esc(p.clear)}</button></p>`;
  return layout({ lang, page: 'favorites', title: p.title, desc: p.desc, body });
}

function page404() {
  const r = S.ru.p404, e = S.en.p404;
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${esc(r.title)} — Beauty Vibe</title>
<meta name="description" content="${esc(r.lead)}">
<link rel="icon" href="${SITE}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${SITE}assets/css/site.css">
<link rel="stylesheet" href="${SITE}assets/css/chat.css">
<script type="module" src="${SITE}assets/js/app.js"></script>
</head>
<body data-page="404" data-base="${SITE}" data-source="bv_404">
<a class="skip" href="#main">${esc(S.ru.skip)}</a>
<header class="site-header"><div class="wrap header-row"><a class="logo" href="${SITE}"><span class="logo-word">Beauty Vibe</span></a><p class="header-cta"><a class="btn btn-cta btn-sm" href="${SITE}#lead">${esc(S.ru.lead.title)}</a> ${mgrBtn('ru', 'btn btn-tg btn-sm')}</p><a class="lang-switch" href="${SITE}en/" lang="en" hreflang="en">English</a></div></header>
<aside class="partner-strip" aria-label="Beauty Vibe × RUUSA"><span class="wrap">${esc(S.ru.partner)}</span></aside>
<main id="main" tabindex="-1" class="wrap">
<h1>${esc(r.h1)}</h1>
<p class="lead">${esc(r.lead)}</p>
<p><a class="btn btn-cta" href="${SITE}">${esc(r.home)}</a> <a class="btn btn-ghost" href="${SITE}shop.html">${esc(S.ru.nav.shop)}</a> ${mgrBtn('ru')}</p>
<div lang="en-US">
<h2>${esc(e.h1)}</h2>
<p>${esc(e.lead)}</p>
<p><a href="${SITE}en/">${esc(e.home)}</a> · <a href="${SITE}en/shop.html">${esc(S.en.nav.shop)}</a></p>
</div>
</main>
<footer class="site-footer">
<div class="wrap">
<nav class="footer-tg" aria-label="${esc(S.ru.tg.title)}"><ul>
<li><a href="${TG_CHANNEL}">${esc(S.ru.tg.channel)} · @beautivib</a></li>
<li><a href="${TG_RUUSA_CHANNEL}">${esc(S.ru.tg.channelRu)} · @ruusashop</a></li>
<li><a href="${TG_GROUP}">${esc(S.ru.tg.group)} · @ruusagroup</a></li>
<li><a href="${TG_MANAGER}">${esc(S.ru.tg.bot)} · @beautyvibeshopbot</a></li>
</ul></nav>
<div data-channels="bv_404"></div>
<p class="footer-small"><a href="${SITE}legal.html">${esc(S.ru.nav.legal)}</a></p>
</div>
</footer>
<div class="rc-root" data-ruslan data-channel="site_beauty" data-track-href="${SITE}track.html" data-lead-href="${SITE}#lead"></div>
<div class="sticky-cta" data-sticky-cta><a class="btn btn-cta" href="${SITE}#lead">${esc(S.ru.lead.title)}</a>${mgrBtn('ru')}</div>
</body>
</html>
`;
}

function sitemap(data) {
  const urls = [];
  const lastmod = data.fx.effective_date;
  for (const lang of ['ru', 'en']) for (const p of [...PAGES, ...data.items.map(itemFile)]) urls.push(pageUrl(lang, p));
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `<url><loc>${u}</loc><lastmod>${lastmod}</lastmod></url>`).join('\n')}
</urlset>
`;
}

function buildPages(data) {
  const gens = { index: pageIndex, shop: pageShop, product: pageProduct, edits: pageEdits, how: pageHow, gift: pageGift, calc: pageCalc, track: pageTrack, compare: pageCompare, faq: pageFaq, legal: pageLegal, favorites: pageFavorites };
  mkdirSync(join(ROOT, 'en'), { recursive: true });
  for (const lang of ['ru', 'en']) {
    for (const p of PAGES) {
      const html = gens[p](lang, data);
      writeFileSync(join(ROOT, lang === 'en' ? 'en' : '', `${p}.html`), html);
    }
  }
  // карточки товаров: item-<slug>.html (RU) и en/item-<slug>.html; устаревшие удаляются
  const want = new Set(data.items.map((it) => `${itemFile(it)}.html`));
  for (const dir of [ROOT, join(ROOT, 'en')]) for (const f of readdirSync(dir)) if (/^item-.+\.html$/.test(f) && !want.has(f)) unlinkSync(join(dir, f));
  for (const lang of ['ru', 'en']) for (const it of data.items) writeFileSync(join(ROOT, lang === 'en' ? 'en' : '', `${itemFile(it)}.html`), pageItem(lang, data, it));
  writeFileSync(join(ROOT, '404.html'), page404(data));
  writeFileSync(join(ROOT, 'sitemap.xml'), sitemap(data));
  // PWA: манифест и service worker (network-first для своего домена, чужие домены и API не перехватываются)
  writeFileSync(join(ROOT, 'manifest.webmanifest'), JSON.stringify({
    name: 'Beauty Vibe × RUUSA', short_name: 'Beauty Vibe', lang: 'ru', dir: 'ltr',
    description: 'Американская косметика и ароматы под заказ с RUUSA.',
    start_url: './', scope: './', id: './', display: 'standalone', background_color: '#FBF4EF', theme_color: '#FBF4EF',
    icons: [
      { src: 'assets/img/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'assets/img/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'assets/img/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }, null, 2) + '\n');
  const ver = hashStr(['assets/js/app.js', 'assets/js/tools.js', 'assets/js/chat.js', 'assets/js/contacts.js', 'assets/js/extras.js', 'assets/js/config.js', 'assets/css/site.css', 'assets/css/chat.css']
    .map((f) => readFileSync(join(ROOT, f), 'utf8')).join('') + JSON.stringify(data)).toString(16);
  writeFileSync(join(ROOT, 'sw.js'), readFileSync(join(ROOT, 'scripts/sw.template.js'), 'utf8').replace('__VERSION__', ver));
}

// ---------- run ----------
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const data = buildData();
  data.clauses = JSON.parse(readFileSync(join(ROOT, 'data/legal-clauses.json'), 'utf8')).clauses;
  buildImages(data);
  buildPages(data);
  if (!existsSync(join(ROOT, 'assets/img/hero-shelf.svg'))) console.warn('WARN: assets/img/hero-shelf.svg missing');
  if (!existsSync(join(ROOT, OG_IMAGE))) console.warn(`WARN: ${OG_IMAGE} missing`);
  console.log(`build ok: ${data.items.length} items, ${(PAGES.length + data.items.length) * 2 + 1} pages, sitemap.xml, sw.js`);
}
