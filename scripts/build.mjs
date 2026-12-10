#!/usr/bin/env node
// Генератор ДЕМО-витрины Beauty Vibe. Без зависимостей: node scripts/build.mjs
// Вход: data/catalog.json (публичный каталог RUUSA, только поля из allowlist).
// Выход (коммитится): data/beauty.json, assets/img/p/*.svg, *.html (RU) и en/*.html (EN, американский английский).
// Сборка детерминирована: без дат и случайностей, поэтому CI проверяет `git diff` после пересборки.

import { readFileSync, writeFileSync, mkdirSync, readdirSync, unlinkSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { quote, fmtRubApprox, fmtUsd, fmtFx, fmtDate, parseFx } from '../assets/js/pricing.js';
import { S, EDITS, FAQ, LEGAL_NOTES, SUBS } from './content.mjs';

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
    const full = { ...src, sub, motif: deriveMotif(src, sub) };
    const out = {};
    for (const k of ALLOWED_FIELDS) if (k in full) out[k] = full[k];
    return out;
  });
  const deny = /apple\s*gift|itunes|app store card|\bmeta\b|ray-ban|instagram|facebook/i;
  for (const it of items) if (deny.test(`${it.brand} ${it.title_ru} ${it.title_en}`)) throw new Error(`denylisted item ${it.slug}`);
  const data = {
    version: cat.version,
    origin: 'demo',
    fx: { usd_rub: cat.fx.usd_rub, effective_date: cat.fx.effective_date, source: 'bundled' },
    subs: SUBS,
    footnotes: cat.footnotes.map((f) => ({ n: f.n, ru: f.ru, en: f.en })),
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
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img" aria-label="ДЕМО-иллюстрация">` +
    `<rect width="400" height="400" fill="${bg}"/>` +
    `<circle cx="${80 + (v % 240)}" cy="${70 + (v % 60)}" r="${60 + (v % 50)}" fill="#F1D3D3" fill-opacity=".55"/>` +
    `<rect x="0" y="290" width="400" height="14" fill="#E9D8B4"/><rect x="0" y="304" width="400" height="4" fill="#A9B8A0"/>` +
    motifSvg(it.motif, fill, deep, ink, v) + set +
    `<text x="200" y="350" text-anchor="middle" font-family="-apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="${fs}" font-weight="600" letter-spacing="1" fill="${ink}">${brand}</text>` +
    `<rect x="300" y="14" width="86" height="30" rx="4" fill="#9E3F57"/>` +
    `<text x="343" y="35" text-anchor="middle" font-family="-apple-system, 'Segoe UI', Roboto, Arial, sans-serif" font-size="16" font-weight="700" fill="#ffffff">ДЕМО</text>` +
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
const PAGES = ['index', 'shop', 'product', 'edits', 'how', 'gift', 'faq', 'legal', 'favorites'];
const NAV = ['shop', 'edits', 'how', 'gift', 'faq', 'favorites'];

function fnref(n, lang) {
  return `<a class="fnref" href="#fn${n}"><span aria-hidden="true">*${n}</span><span class="sr-only">${lang === 'en' ? 'footnote' : 'сноска'} ${n}</span></a>`;
}
// «*5» внутри строк контента → ссылка на сноску.
function withRefs(text, lang) { return esc(text).replace(/\*(\d{1,2})\b/g, (_, n) => fnref(Number(n), lang)); }

const CSP = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self' https://ruusashop.pplx.app; font-src 'none'; object-src 'none'; frame-src 'none'; worker-src 'none'; manifest-src 'none'; base-uri 'none'; form-action 'self'";

function ruusaUrl(lang, page) { return RUUSA + (lang === 'en' ? 'en/' : '') + page; }
export function preorderUrl(lang, slug) { return `${ruusaUrl(lang, 'preorder.html')}?slug=${encodeURIComponent(slug)}&amp;from=bvs`; }

function footer(lang, data, pageNotes, base) {
  const t = S[lang];
  const first = [...new Set(pageNotes)].sort((a, b) => a - b);
  const rest = data.footnotes.map((f) => f.n).filter((n) => !first.includes(n));
  const li = (n) => { const f = data.footnotes.find((x) => x.n === n); return `<li id="fn${n}"><span class="fn-n">*${n}</span> ${esc(f[lang])}</li>`; };
  return `<footer class="site-footer" data-footnotes="15" aria-labelledby="fn-h">
<div class="wrap">
<nav class="footer-nav" aria-label="${esc(t.footerNav)}">
<ul>
<li><a href="${base}legal.html">${esc(t.nav.legal)}</a></li>
<li><a href="${base}faq.html">${esc(t.nav.faq)}</a></li>
<li><a href="${base}how.html">${esc(t.nav.how)}</a></li>
<li><a href="${ruusaUrl(lang, 'track.html')}">${esc(t.ruusa.track)}</a></li>
<li><a href="${ruusaUrl(lang, 'flights.html')}">${esc(t.ruusa.flights)}</a></li>
<li><a href="${ruusaUrl(lang, 'delivery.html')}">${esc(t.ruusa.delivery)}</a></li>
</ul>
</nav>
<p class="footer-partner">${withRefs(t.partnerFooter, lang)}</p>
<h2 id="fn-h" class="fn-title">${esc(t.fnTitle)}</h2>
<p class="fn-sub">${esc(t.fnThisPage)}</p>
<ol class="fn-list">
${first.map(li).join('\n')}
</ol>
<p class="fn-sub">${esc(t.fnOther)}</p>
<ol class="fn-list">
${rest.map(li).join('\n')}
</ol>
<p class="footer-small">${esc(t.footerSmall)}</p>
</div>
</footer>`;
}

function layout({ lang, page, title, desc, body, notes, data, h1Static = true }) {
  const t = S[lang];
  const base = lang === 'en' ? '../' : '';
  const other = lang === 'en' ? `../${page}.html` : `en/${page}.html`;
  const nav = NAV.map((p) => `<li><a href="${p}.html"${p === page ? ' aria-current="page"' : ''}>${esc(t.nav[p])}</a></li>`).join('');
  void h1Static;
  return `<!doctype html>
<html lang="${lang === 'en' ? 'en-US' : 'ru'}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>${lang === 'en' ? 'DEMO (ДЕМО)' : 'ДЕМО'} · ${esc(title)} — Beauty Vibe</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="${base}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${base}assets/css/site.css">
<script type="module" src="${base}assets/js/app.js"></script>
</head>
<body data-page="${page}" data-base="${base}">
<a class="skip" href="#main">${esc(t.skip)}</a>
<section class="demo-banner" aria-label="${lang === 'en' ? 'Demo mode' : 'Демо-режим'}"><div class="wrap"><strong>${esc(t.demo)}</strong>${lang === 'en' ? ' <span lang="ru">(ДЕМО)</span>' : ''} · ${esc(t.banner)} <a href="${base}legal.html">${esc(t.bannerMore)}</a> ${fnref(1, lang)}</div></section>
<header class="site-header">
<div class="wrap header-row">
<a class="logo" href="${lang === 'en' ? 'index.html' : 'index.html'}"><span class="logo-word">Beauty Vibe</span> <span class="logo-demo">${esc(t.demo)}</span></a>
<a class="seal" href="${ruusaUrl(lang, 'index.html')}">${esc(t.seal)}</a>
<a class="lang-switch" href="${other}" hreflang="${lang === 'en' ? 'ru' : 'en'}" lang="${lang === 'en' ? 'ru' : 'en'}" data-lang-switch>${esc(t.langSwitch)}</a>
</div>
<nav class="wrap main-nav" aria-label="${esc(t.mainNav)}"><ul>${nav}</ul></nav>
</header>
<aside class="partner-strip" aria-label="${lang === 'en' ? 'Partnership' : 'Партнёрство'}"><span class="wrap">${withRefs(t.partner, lang)}</span></aside>
<main id="main" tabindex="-1" class="wrap">
${body}
</main>
${footer(lang, data, notes, '')}
</body>
</html>
`;
}

// ---------- cards ----------
function badges(it, lang) {
  const t = S[lang];
  const b = [];
  if (it.not_in_trunk) b.push(`<span class="badge badge-warn">${esc(t.badge.notInTrunk)}</span>`);
  else if (it.golden_zone) b.push(`<span class="badge badge-gold">${esc(t.badge.golden)}</span>`);
  if (it.bundle_qty > 1) b.push(`<span class="badge">${esc(t.badge.set)} ×${it.bundle_qty}</span>`);
  if (!it.liquid_ml) b.push(`<span class="badge badge-sage">${esc(t.badge.noLiquid)}</span>`);
  if (it.tags.includes('not-in-ru-retail')) b.push(`<span class="badge">${esc(t.badge.onlyUs)}</span>`);
  return b.join(' ');
}

function card(it, lang, data, level = 3, extraAttr = '') {
  const t = S[lang];
  const base = lang === 'en' ? '../' : '';
  const fx = data.fx.usd_rub;
  const q = quote(it.price_usd_ref, fx, it.markup_pct);
  const title = it[`title_${lang}`];
  const search = `${it.brand} ${it.title_ru} ${it.title_en}`.toLowerCase().replace(/ё/g, 'е');
  const cta = it.not_in_trunk
    ? `<p class="card-blocked">${withRefs(t.notInTrunkShort, lang)}</p>`
    : `<a class="btn btn-cta" href="${preorderUrl(lang, it.slug)}">${esc(t.preorder)}<span class="sr-only"> — ${esc(title)}</span></a>`;
  return `<li class="card" data-slug="${esc(it.slug)}" data-sub="${it.sub}" data-brand="${esc(it.brand)}" data-usd="${it.price_usd_ref}" data-markup="${it.markup_pct}" data-trunk="${it.trunk_score}" data-golden="${it.golden_zone && !it.not_in_trunk ? 1 : 0}" data-liquid="${it.liquid_ml || 0}" data-set="${it.bundle_qty > 1 ? 1 : 0}" data-search="${esc(search)}"${extraAttr}>
<article class="card-inner">
<a class="card-link" href="${base === '' ? '' : ''}product.html?slug=${encodeURIComponent(it.slug)}">
<img src="${base}assets/img/p/${esc(it.slug)}.svg" alt="" width="400" height="400" loading="lazy" decoding="async">
<span class="card-brand">${esc(it.brand)}</span>
<h${level} class="card-title">${esc(title)}</h${level}>
</a>
<p class="card-badges">${badges(it, lang)}</p>
<p class="card-price"><span class="price-main" data-q="goods" data-fmt="approx">${fmtRubApprox(q.goodsK, lang)}</span> <span class="price-note">${esc(t.estimate)} ${fnref(2, lang)}</span></p>
<p class="card-split">${esc(fmtUsd(it.price_usd_ref, lang))} ${esc(t.inUs)} · ${esc(t.markupShort)} ${it.markup_pct}% · ${esc(t.prepayShort)} <span data-q="prepay" data-fmt="approx">${fmtRubApprox(q.prepayK, lang)}</span></p>
<p class="card-excl">${withRefs(t.exclShort, lang)}</p>
<p class="card-notes">${withRefs(t.cardNotes, lang)}</p>
<div class="card-actions">${cta}</div>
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
  return `<p class="fx-status" data-fx-status role="status" aria-live="polite">${withRefs(txt, lang)}</p>`;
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
<p class="lead">${withRefs(p.lead, lang)}</p>
<p class="hero-cta"><a class="btn btn-cta" href="shop.html">${esc(p.ctaShop)}</a> <a class="btn btn-ghost" href="how.html">${esc(p.ctaHow)}</a></p>
<p class="seal-line"><a class="seal seal-lg" href="${ruusaUrl(lang, 'flights.html')}">${esc(t.seal)}</a> <span class="muted">${esc(p.sealNote)}</span></p>
</div>
<img class="hero-art" src="${lang === 'en' ? '../' : ''}assets/img/hero-shelf.svg" alt="" width="520" height="420">
</section>

<section aria-labelledby="h-subs">
<h2 id="h-subs">${esc(p.subsTitle)}</h2>
<ul class="sub-tiles" role="list">
${subs}
</ul>
</section>

<section aria-labelledby="h-edits" class="band">
<h2 id="h-edits">${esc(p.editsTitle)}</h2>
<p>${esc(p.editsLead)}</p>
<ul class="edit-teasers" role="list">
${edits}
</ul>
<p><a href="edits.html">${esc(p.editsAll)}</a></p>
</section>

<section aria-labelledby="h-feat">
<h2 id="h-feat">${esc(p.featTitle)}</h2>
${fxStatus(lang, data)}
${cardList(featured, lang, data, 3)}
</section>

<section aria-labelledby="h-honest" class="band honest">
<h2 id="h-honest">${esc(p.honestTitle)}</h2>
<p>${withRefs(p.honestLead, lang)}</p>
<dl class="price-split" data-quote-block ${exAttr}>
<div><dt>${esc(t.split.goodsUs)}</dt><dd>${esc(fmtUsd(ex.price_usd_ref, lang))} → <span data-q="usdrub" data-fmt="approx">${fmtRubApprox(q.usdInRubK, lang)}</span></dd></div>
<div><dt>${esc(t.split.work.replace('{m}', ex.markup_pct))}</dt><dd><span data-q="work" data-fmt="approx">${fmtRubApprox(q.workK, lang)}</span></dd></div>
<div class="split-total"><dt>${esc(t.split.total)} ${fnref(2, lang)}</dt><dd><span data-q="goods" data-fmt="approx">${fmtRubApprox(q.goodsK, lang)}</span></dd></div>
<div><dt>${esc(t.split.prepay)}</dt><dd><span data-q="prepay" data-fmt="approx">${fmtRubApprox(q.prepayK, lang)}</span></dd></div>
</dl>
<p class="excl">${withRefs(t.excl, lang)}</p>
<p class="muted">${esc(p.honestExample.replace('{title}', `${ex.brand} ${ex['title_' + lang]}`))}</p>
</section>

<section aria-labelledby="h-when">
<h2 id="h-when">${esc(p.whenTitle)}</h2>
<ul class="ticks">${p.when.map((x) => `<li>${withRefs(x, lang)}</li>`).join('')}</ul>
</section>

<section aria-labelledby="h-ruusa" class="band">
<h2 id="h-ruusa">${esc(p.ruusaTitle)}</h2>
<p>${withRefs(p.ruusaLead, lang)}</p>
<ul class="link-row" role="list">
<li><a class="btn btn-ghost" href="${ruusaUrl(lang, 'flights.html')}">${esc(t.ruusa.flights)}</a></li>
<li><a class="btn btn-ghost" href="${ruusaUrl(lang, 'delivery.html')}">${esc(t.ruusa.delivery)}</a></li>
<li><a class="btn btn-ghost" href="${ruusaUrl(lang, 'track.html')}">${esc(t.ruusa.track)}</a></li>
</ul>
</section>`;
  return layout({ lang, page: 'index', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: [1, 2, 4, 5, 8, 10, 12, 13, 15], data });
}

function pageShop(lang, data) {
  const t = S[lang];
  const p = t.shop;
  const brands = [...new Set(data.items.map((i) => i.brand))].sort((a, b) => a.localeCompare(b, 'en'));
  const sorted = [...data.items].sort((a, b) => b.trunk_score - a.trunk_score || a.slug.localeCompare(b.slug));
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${withRefs(p.lead, lang)}</p>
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
<div class="check"><input id="f-noliquid" name="noliquid" type="checkbox" value="1"><label for="f-noliquid">${esc(p.noliquid)}</label></div>
<div class="check"><input id="f-sets" name="sets" type="checkbox" value="1"><label for="f-sets">${esc(p.sets)}</label></div>
</fieldset>
<div class="field"><label for="f-sort">${esc(p.sort)}</label><select id="f-sort" name="sort"><option value="trunk">${esc(p.sortTrunk)}</option><option value="price-asc">${esc(p.sortPriceAsc)}</option><option value="price-desc">${esc(p.sortPriceDesc)}</option></select></div>
<p class="form-actions"><button class="btn btn-cta" type="submit">${esc(p.apply)}</button> <button class="btn btn-ghost" type="reset" id="f-reset">${esc(p.reset)}</button></p>
<p class="muted small">${withRefs(p.trunkHelp, lang)}</p>
</form>
</details>
<section class="results" aria-labelledby="h-results">
<h2 id="h-results" class="h-small">${esc(p.results)}</h2>
<p id="shop-count" class="count" role="status" aria-live="polite">${esc(p.count(data.items.length, data.items.length))}</p>
${fxStatus(lang, data)}
<noscript><p class="notice">${esc(p.noscript)}</p></noscript>
${cardList(sorted, lang, data, 3, 'cards')}
<p id="shop-empty" class="notice" hidden>${esc(p.empty)}</p>
</section>
</div>`;
  return layout({ lang, page: 'shop', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: [1, 2, 3, 4, 5, 8, 10, 12, 15], data });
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
  return layout({ lang, page: 'product', title: p.title, desc: p.desc, body, notes: [1, 2, 4, 5, 8, 10, 12, 13, 15], data });
}

function pageEdits(lang, data) {
  const t = S[lang];
  const p = t.edits;
  const toc = EDITS.map((e) => `<li><a href="#${e.id}">${esc(e[lang].title)}</a></li>`).join('');
  const secs = EDITS.map((e) => `
<section class="edit" id="${e.id}" aria-labelledby="h-${e.id}">
<h2 id="h-${e.id}">${esc(e[lang].title)}</h2>
<p class="edit-intro" data-intro>${withRefs(e[lang].intro, lang)}</p>
${cardList(editItems(data, e.id), lang, data, 3)}
</section>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${withRefs(p.lead, lang)}</p>
<nav aria-label="${esc(p.toc)}" class="toc"><ul>${toc}</ul></nav>
${fxStatus(lang, data)}
${secs}`;
  return layout({ lang, page: 'edits', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: [1, 2, 5, 8, 10, 12], data });
}

function pageHow(lang, data) {
  const t = S[lang];
  const p = t.how;
  const steps = p.steps.map((s) => `<li><h3>${esc(s.h)}</h3><p>${withRefs(s.p, lang)}</p>${s.link ? `<p><a href="${ruusaUrl(lang, s.link)}">${esc(s.linkText)}</a></p>` : ''}</li>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${withRefs(p.lead, lang)}</p>
<h2 class="sr-only">${lang === 'en' ? 'Steps' : 'Шаги'}</h2>
<ol class="steps">
${steps}
</ol>
<section class="band" aria-labelledby="h-partner" id="partner">
<h2 id="h-partner">${esc(p.partnerTitle)}</h2>
${p.partner.map((x) => `<p>${withRefs(x, lang)}</p>`).join('\n')}
</section>
<section aria-labelledby="h-timing">
<h2 id="h-timing">${esc(p.timingTitle)}</h2>
${p.timing.map((x) => `<p>${withRefs(x, lang)}</p>`).join('\n')}
</section>
<section aria-labelledby="h-formula" class="band">
<h2 id="h-formula">${esc(p.formulaTitle)}</h2>
<p class="formula">${withRefs(p.formula, lang)}</p>
<p>${withRefs(t.excl, lang)}</p>
</section>`;
  return layout({ lang, page: 'how', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: [1, 2, 4, 6, 7, 8, 12, 13, 15], data });
}

function pageGift(lang, data) {
  const t = S[lang];
  const p = t.gift;
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${withRefs(p.lead, lang)}</p>
<div class="gift-card-art" aria-hidden="true"><span class="gc-brand">Beauty Vibe × RUUSA</span><span class="gc-code">DEMO-GC-XXXX</span><span class="gc-demo">${esc(t.demo)}</span></div>
${p.body.map((x) => `<p>${withRefs(x, lang)}</p>`).join('\n')}
<p><a class="btn btn-cta" href="${ruusaUrl(lang, 'gift-cards.html')}">${esc(p.cta)}</a></p>
<section aria-labelledby="h-gift-sets" class="band">
<h2 id="h-gift-sets">${esc(p.setsTitle)}</h2>
<p>${esc(p.setsLead)}</p>
<p><a href="edits.html#holiday-sets">${esc(p.setsLink)}</a></p>
</section>`;
  return layout({ lang, page: 'gift', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: [1, 13, 14], data });
}

function pageFaq(lang, data) {
  const t = S[lang];
  const p = t.faq;
  const groups = FAQ.map((g) => `
<section aria-labelledby="h-${g.id}">
<h2 id="h-${g.id}">${esc(g[lang].title)}</h2>
${g.items.map((q, i) => `<details class="faq-item" id="${g.id}-${i + 1}"><summary>${esc(q[lang].q)}</summary>${q[lang].a.map((x) => `<p>${withRefs(x, lang)}</p>`).join('')}</details>`).join('\n')}
</section>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${withRefs(p.lead, lang)}</p>
${groups}`;
  return layout({ lang, page: 'faq', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: [1, 2, 3, 4, 5, 6, 8, 10, 13, 15], data });
}

function pageLegal(lang, data) {
  const t = S[lang];
  const p = t.legal;
  const key = [5, 8, 10].map((n) => {
    const f = data.footnotes.find((x) => x.n === n);
    return `<li class="legal-key" id="legal-${n}"><h3><span class="fn-n">*${n}</span> ${esc(LEGAL_NOTES[n][lang].h)}</h3><p><strong>${esc(f[lang])}</strong></p><p>${withRefs(LEGAL_NOTES[n][lang].p, lang)}</p></li>`;
  }).join('\n');
  const all = data.footnotes.map((f) => `<li id="legal-all-${f.n}"><span class="fn-n">*${f.n}</span> ${esc(f[lang])}${LEGAL_NOTES[f.n] && ![5, 8, 10].includes(f.n) ? ` <span class="muted">${esc(LEGAL_NOTES[f.n][lang].p)}</span>` : ''}</li>`).join('\n');
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${withRefs(p.lead, lang)}</p>
<section aria-labelledby="h-key">
<h2 id="h-key">${esc(p.keyTitle)}</h2>
<ul class="legal-keys" role="list">
${key}
</ul>
</section>
<section aria-labelledby="h-all" class="band">
<h2 id="h-all">${esc(p.allTitle)}</h2>
<ol class="legal-all">
${all}
</ol>
</section>
<section aria-labelledby="h-site">
<h2 id="h-site">${esc(p.siteTitle)}</h2>
<ul class="ticks">${p.site.map((x) => `<li>${withRefs(x, lang)}</li>`).join('')}</ul>
</section>`;
  return layout({ lang, page: 'legal', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: data.footnotes.map((f) => f.n), data });
}

function pageFavorites(lang, data) {
  const t = S[lang];
  const p = t.favorites;
  const items = [...data.items].sort((a, b) => a.slug.localeCompare(b.slug));
  const body = `
<h1>${esc(p.h1)}</h1>
<p class="lead">${withRefs(p.lead, lang)}</p>
<noscript><p class="notice">${esc(p.noscript)}</p></noscript>
<p id="fav-empty" class="notice" hidden>${esc(p.empty)} <a href="shop.html">${esc(t.nav.shop)}</a></p>
<p id="fav-count" class="count" role="status" aria-live="polite"></p>
${fxStatus(lang, data)}
<ul class="cards" role="list" data-fav-list>
${items.map((it) => card(it, lang, data, 2, ' hidden')).join('\n')}
</ul>
<p><button type="button" class="btn btn-ghost" id="fav-clear" hidden>${esc(p.clear)}</button></p>`;
  return layout({ lang, page: 'favorites', title: p.title, desc: p.lead.replace(/\*\d+/g, ''), body, notes: [1, 2, 5, 6, 8, 10, 12], data });
}

function page404(data) {
  const r = S.ru.p404, e = S.en.p404;
  const fnRu = data.footnotes.map((f) => `<li id="fn${f.n}"><span class="fn-n">*${f.n}</span> ${esc(f.ru)}</li>`).join('\n');
  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<meta name="referrer" content="strict-origin-when-cross-origin">
<title>ДЕМО · Страница не найдена — Beauty Vibe</title>
<link rel="icon" href="${SITE}assets/img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${SITE}assets/css/site.css">
</head>
<body data-page="404">
<a class="skip" href="#main">Перейти к содержанию</a>
<section class="demo-banner" aria-label="Демо-режим"><div class="wrap"><strong>ДЕМО</strong> · ${esc(S.ru.banner)} <a href="${SITE}legal.html">${esc(S.ru.bannerMore)}</a></div></section>
<header class="site-header"><div class="wrap header-row"><a class="logo" href="${SITE}"><span class="logo-word">Beauty Vibe</span> <span class="logo-demo">ДЕМО</span></a><a class="lang-switch" href="${SITE}en/" lang="en" hreflang="en">English</a></div></header>
<aside class="partner-strip" aria-label="Партнёрство"><span class="wrap">${esc(S.ru.partner.replace(/\s*\*\d+/g, ''))}</span></aside>
<main id="main" tabindex="-1" class="wrap">
<h1>${esc(r.h1)}</h1>
<p class="lead">${esc(r.lead)}</p>
<p><a class="btn btn-cta" href="${SITE}">${esc(r.home)}</a> <a class="btn btn-ghost" href="${SITE}shop.html">${esc(S.ru.nav.shop)}</a></p>
<div lang="en-US">
<h2>${esc(e.h1)}</h2>
<p>${esc(e.lead)}</p>
<p><a href="${SITE}en/">${esc(e.home)}</a> · <a href="${SITE}en/shop.html">${esc(S.en.nav.shop)}</a></p>
</div>
</main>
<footer class="site-footer" data-footnotes="15" aria-labelledby="fn-h">
<div class="wrap">
<h2 id="fn-h" class="fn-title">${esc(S.ru.fnTitle)}</h2>
<ol class="fn-list">
${fnRu}
</ol>
</div>
</footer>
</body>
</html>
`;
}

function buildPages(data) {
  const gens = { index: pageIndex, shop: pageShop, product: pageProduct, edits: pageEdits, how: pageHow, gift: pageGift, faq: pageFaq, legal: pageLegal, favorites: pageFavorites };
  mkdirSync(join(ROOT, 'en'), { recursive: true });
  for (const lang of ['ru', 'en']) {
    for (const p of PAGES) {
      const html = gens[p](lang, data);
      writeFileSync(join(ROOT, lang === 'en' ? 'en' : '', `${p}.html`), html);
    }
  }
  writeFileSync(join(ROOT, '404.html'), page404(data));
}

// ---------- run ----------
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const data = buildData();
  buildImages(data);
  buildPages(data);
  if (!existsSync(join(ROOT, 'assets/img/hero-shelf.svg'))) console.warn('WARN: assets/img/hero-shelf.svg missing');
  console.log(`build ok: ${data.items.length} items, ${PAGES.length * 2 + 1} pages`);
}
