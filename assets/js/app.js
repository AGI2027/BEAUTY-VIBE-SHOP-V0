// Beauty Vibe · ДЕМО. Ванильный JS без зависимостей.
// DOM строится только через createElement/textContent (без HTML-строк).
import { quote, parseFx, fmtRub, fmtRubApprox, fmtUsd, fmtFx, fmtDate } from './pricing.js';

const LANG = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'ru';
const BASE = document.body.dataset.base || '';
const PAGE = document.body.dataset.page || '';
const FX_URL = 'https://ruusashop.pplx.app/port/8000/api/public/fx';
const FX_TIMEOUT_MS = 12000;
const KEY = 'bvs:v0:';
const RUUSA = 'https://agi2027.github.io/RUUSA-SHOP-V0/' + (LANG === 'en' ? 'en/' : '');

const T = {
  ru: {
    fav: 'В избранное', favOn: 'В избранном',
    fxLive: 'Курс ЦБ РФ: {fx} ₽ за $1 на {date} — получен с демо-сервера RUUSA',
    fxStale: 'Курс ЦБ РФ: {fx} ₽ за $1 на {date} — курс устарел, расчёт ориентировочный',
    fxFallback: 'Сервер курса недоступен — показан сохранённый курс ЦБ РФ: {fx} ₽ за $1 на {date}',
    footnote: 'сноска',
    notFound: 'Товар не найден', notFoundText: 'Такого товара нет на демо-витрине. Откройте витрину, чтобы выбрать другой.',
    toShop: 'Перейти в витрину',
    priceTitle: 'Цена — ориентир',
    goodsUs: 'Товар по цене США', work: 'Работа RUUSA (наценка {m}%)', total: 'Итого за товар', prepay: 'Предоплата 50%',
    rest: 'остаток {r} — при получении',
    fxAt: 'по курсу ЦБ РФ {fx} ₽ за $1 на {date}',
    excl: 'Без учёта: доставки по РФ *15, таможенных платежей *4, налога штата США.',
    estimated: 'Цена в США для этой позиции оценочная: точную сумму фиксирует RUUSA при оформлении *2.',
    preorder: 'Предзаказать на RUUSA (ДЕМО)',
    preorderNote: 'Предзаказ оформляется на демо-сайте RUUSA (партнёрский проект). Демо-оплата 50% не списывает деньги *13.',
    blocked: 'Не помещается в чемодан: флакон больше 0,5 л. Предзаказ недоступен — это демо-пример ограничения *8.',
    liquid: 'Летит в багаже: флакон до 0,5 л *8',
    noLiquid: 'Без жидкостей: не расходует лимит жидкостей рейса.',
    importantTitle: 'Важно знать',
    n5: 'Для косметики требуются декларации соответствия ЕАЭС и маркировка «Честный ЗНАК». В ДЕМО их нет. *5',
    n8: 'Парфюмерия, аэрозоли, литий и алкоголь подпадают под авиационные ограничения, поэтому объём на рейс ограничен. *8',
    n10: 'Подлинность и права на бренд требуют документального подтверждения; изображение — условная заглушка. *10',
    trunkTitle: 'В чемодане',
    dims: 'Размер упаковки', weight: 'Вес', liquidMl: 'Жидкость', trunk: 'Индекс чемодана', golden: 'Золотая зона',
    yes: 'да', no: 'нет', cm: 'см', kg: 'кг', ml: 'мл',
    goldenYes: 'да — до 2 кг и 30×20×10 см, приоритет в рейсе', goldenNo: 'нет',
    trunkHelp: 'чем больше ценности на килограмм и литр, тем выше; это ориентир, а не оценка качества',
    diagram: 'Схема, вид сверху: упаковка {d} см в чемодане 75×50×30 см; пунктир — золотая зона 30×20 см',
    suitcase: 'чемодан 75×50', goldenZone: 'золотая зона',
    timingTitle: 'Сроки и доставка',
    timing: 'Срок зависит от ближайшего рейса (2–4 в месяц); в ДЕМО сроки не гарантируются. Доставку по РФ рассчитывает перевозчик после прихода товара в Москву *15.',
    flights: 'Рейсы и загрузка чемодана (RUUSA)', delivery: 'Доставка по РФ (RUUSA)', track: 'Трекинг заказа (RUUSA)',
    more: 'Ещё в разделе «{s}»', set: 'Набор', pcs: 'шт.', imgAlt: 'Иллюстрация: {m}, {d} см (ДЕМО)',
    motif: { bottle: 'флакон', compact: 'компактная пудреница', jar: 'баночка', tube: 'тюбик', lipstick: 'помада' },
    count: (n, t) => `Показано: ${n} из ${t}`,
    favCount: (n) => `В избранном: ${n}`,
    docTitle: 'ДЕМО · {t} — Beauty Vibe',
  },
  en: {
    fav: 'Add to favorites', favOn: 'In favorites',
    fxLive: 'Bank of Russia rate: {fx} RUB per $1 as of {date} — from the RUUSA demo server',
    fxStale: 'Bank of Russia rate: {fx} RUB per $1 as of {date} — the rate is outdated; figures are estimates',
    fxFallback: 'The rate server is unavailable — showing the saved Bank of Russia rate: {fx} RUB per $1 as of {date}',
    footnote: 'footnote',
    notFound: 'Product not found', notFoundText: 'This product is not in the demo shop. Open the shop to pick another one.',
    toShop: 'Go to the shop',
    priceTitle: 'Price estimate',
    goodsUs: 'Item at the U.S. price', work: 'RUUSA service (markup {m}%)', total: 'Item total', prepay: '50% prepayment',
    rest: 'remaining {r} due on delivery',
    fxAt: 'at the Bank of Russia rate of {fx} RUB per $1 as of {date}',
    excl: 'Excludes: shipping in Russia *15, customs payments *4, U.S. sales tax.',
    estimated: 'The U.S. price for this item is estimated; RUUSA confirms the exact amount at checkout *2.',
    preorder: 'Preorder on RUUSA (DEMO)',
    preorderNote: 'Preorders are placed on the RUUSA demo site (partner project). The 50% demo payment charges no money *13.',
    blocked: 'Does not fit the suitcase: the bottle is over 0.5 L. Preorder is unavailable — this is a demo example of a limit *8.',
    liquid: 'Travels in checked baggage: bottle up to 0.5 L *8',
    noLiquid: 'No liquids: does not use the flight\'s liquid allowance.',
    importantTitle: 'Good to know',
    n5: 'Cosmetics require EAEU declarations of conformity and Chestny ZNAK labeling. The DEMO has neither. *5',
    n8: 'Fragrance, aerosols, lithium batteries, and alcohol are subject to aviation restrictions, so volume per flight is capped. *8',
    n10: 'Authenticity and brand rights require documentary proof; the image is a generic placeholder. *10',
    trunkTitle: 'In the suitcase',
    dims: 'Package size', weight: 'Weight', liquidMl: 'Liquid', trunk: 'Suitcase index', golden: 'Golden zone',
    yes: 'yes', no: 'no', cm: 'cm', kg: 'kg', ml: 'ml',
    goldenYes: 'yes — up to 2 kg and 30×20×10 cm, priority on a flight', goldenNo: 'no',
    trunkHelp: 'more value per kilogram and liter scores higher; it is a guide, not a quality rating',
    diagram: 'Top-view diagram: a {d} cm package in a 75×50×30 cm suitcase; the dashed box is the 30×20 cm golden zone',
    suitcase: 'suitcase 75×50', goldenZone: 'golden zone',
    timingTitle: 'Timing and shipping',
    timing: 'Timing depends on the next flight (2–4 per month); it is not guaranteed in the DEMO. The carrier quotes shipping in Russia once the item is in Moscow *15.',
    flights: 'Flights and suitcase load (RUUSA)', delivery: 'Shipping in Russia (RUUSA)', track: 'Order tracking (RUUSA)',
    more: 'More in {s}', set: 'Set', pcs: 'pcs', imgAlt: 'Illustration: {m}, {d} cm (DEMO)',
    motif: { bottle: 'a bottle', compact: 'a compact', jar: 'a jar', tube: 'a tube', lipstick: 'a lipstick' },
    count: (n, t) => `Showing ${n} of ${t}`,
    favCount: (n) => `Favorites: ${n}`,
    docTitle: 'DEMO (ДЕМО) · {t} — Beauty Vibe',
  },
}[LANG];

// ---------- utils ----------
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  return el;
}
function fnref(n) {
  return h('a', { class: 'fnref', href: `#fn${n}` }, h('span', { 'aria-hidden': 'true', text: `*${n}` }), h('span', { class: 'sr-only', text: ` ${T.footnote} ${n}` }));
}
/** Текст со ссылками «*N» → массив узлов. */
function refs(text) {
  const out = [];
  let last = 0;
  const re = /\*(\d{1,2})\b/g;
  let m;
  while ((m = re.exec(text))) { out.push(text.slice(last, m.index)); out.push(fnref(Number(m[1]))); last = re.lastIndex; }
  out.push(text.slice(last));
  return out.filter((x) => x !== '');
}
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (k in o ? o[k] : ''));
const store = {
  get(k, dflt) { try { const v = localStorage.getItem(KEY + k); return v === null ? dflt : JSON.parse(v); } catch { return dflt; } },
  set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* приватный режим / квота */ } },
  del(k) { try { localStorage.removeItem(KEY + k); } catch { /* ignore */ } },
};
const SLUG_RE = /^[a-z0-9-]{3,64}$/;

// ---------- data & fx ----------
let dataPromise = null;
function loadData() {
  if (!dataPromise) dataPromise = fetch(BASE + 'data/beauty.json', { credentials: 'same-origin' }).then((r) => { if (!r.ok) throw new Error('data ' + r.status); return r.json(); });
  return dataPromise;
}

const fxState = { fx4: null, date: '', mode: 'saved' };

async function fetchLiveFx() {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), FX_TIMEOUT_MS);
  try {
    const r = await fetch(FX_URL, { credentials: 'omit', mode: 'cors', cache: 'no-store', signal: ctl.signal, headers: { Accept: 'application/json' } });
    if (!r.ok) return null;
    const j = await r.json();
    if (!j || j.available !== true || typeof j.usd_rub !== 'string') return null;
    const fx4 = parseFx(j.usd_rub);
    if (fx4 === null || !/^\d{4}-\d{2}-\d{2}$/.test(String(j.effective_date))) return null;
    return { fx4, date: j.effective_date, mode: j.stale ? 'stale' : 'live' };
  } catch { return null; } finally { clearTimeout(timer); }
}

function renderFxStatus() {
  const tpl = fxState.mode === 'live' ? T.fxLive : fxState.mode === 'stale' ? T.fxStale : T.fxFallback;
  const txt = fill(tpl, { fx: fmtFx(fxState.fx4, LANG), date: fmtDate(fxState.date, LANG) }) + ' *12';
  for (const el of document.querySelectorAll('[data-fx-status]')) { el.replaceChildren(...refs(txt)); el.dataset.mode = fxState.mode; }
}

/** Пересчёт всех [data-q] по текущему курсу. Контейнер цены несёт data-usd и data-markup. */
function applyPrices(root = document) {
  if (fxState.fx4 === null) return;
  const fx = (fxState.fx4 / 10000).toFixed(4);
  for (const el of root.querySelectorAll('[data-q]')) {
    const box = el.closest('[data-usd][data-markup]');
    if (!box) continue;
    const q = quote(Number(box.dataset.usd), fx, Number(box.dataset.markup));
    const k = { goods: q.goodsK, prepay: q.prepayK, usdrub: q.usdInRubK, work: q.workK, rest: q.restK }[el.dataset.q];
    if (k === undefined) continue;
    el.textContent = el.dataset.fmt === 'exact' ? fmtRub(k, LANG) : fmtRubApprox(k, LANG);
  }
  for (const el of root.querySelectorAll('[data-rest-note]')) {
    const box = el.closest('[data-usd][data-markup]');
    const q = quote(Number(box.dataset.usd), fx, Number(box.dataset.markup));
    el.textContent = fill(T.rest, { r: fmtRub(q.restK, LANG) });
  }
  for (const el of root.querySelectorAll('[data-fx-at]')) el.replaceChildren(...refs(fill(T.fxAt, { fx: fmtFx(fxState.fx4, LANG), date: fmtDate(fxState.date, LANG) }) + ' *12'));
}

async function initFx() {
  try {
    const data = await loadData();
    fxState.fx4 = parseFx(data.fx.usd_rub);
    fxState.date = data.fx.effective_date;
    fxState.mode = 'saved';
  } catch { return; }
  const live = await fetchLiveFx();
  if (live) Object.assign(fxState, live);
  renderFxStatus();
  applyPrices();
}

// ---------- favorites ----------
const favs = {
  list() { const v = store.get('favs', []); return Array.isArray(v) ? v.filter((s) => typeof s === 'string' && SLUG_RE.test(s)).slice(0, 200) : []; },
  has(s) { return this.list().includes(s); },
  toggle(s) { const l = this.list(); const i = l.indexOf(s); if (i >= 0) l.splice(i, 1); else l.push(s); store.set('favs', l); return i < 0; },
};

function favButton(slug, title) {
  const on = favs.has(slug);
  const icon = h('span', { class: 'fav-icon', 'aria-hidden': 'true', text: on ? '♥' : '♡' });
  const label = h('span', { class: 'fav-label', text: T.fav });
  const btn = h('button', { type: 'button', class: 'btn-fav', 'aria-pressed': on ? 'true' : 'false', 'data-fav': slug }, icon, ' ', label, h('span', { class: 'sr-only', text: ` — ${title}` }));
  btn.addEventListener('click', () => {
    const now = favs.toggle(slug);
    for (const b of document.querySelectorAll(`[data-fav="${slug}"]`)) {
      b.setAttribute('aria-pressed', now ? 'true' : 'false');
      b.querySelector('.fav-icon').textContent = now ? '♥' : '♡';
    }
    if (PAGE === 'favorites') renderFavorites();
  });
  return btn;
}

function decorateCards() {
  for (const li of document.querySelectorAll('li.card[data-slug]')) {
    const actions = li.querySelector('.card-actions');
    if (!actions || actions.querySelector('[data-fav]')) continue;
    const title = (li.querySelector('.card-title') || {}).textContent || li.dataset.slug;
    actions.append(favButton(li.dataset.slug, title));
  }
}

// ---------- shop ----------
function initShop() {
  const form = document.getElementById('filters');
  const list = document.querySelector('.results .cards');
  if (!form || !list) return;
  const cards = [...list.querySelectorAll('li.card')];
  const total = cards.length;
  const count = document.getElementById('shop-count');
  const empty = document.getElementById('shop-empty');
  const f = (n) => form.elements.namedItem(n);
  const wrap = document.getElementById('filters-wrap');
  // Фильтры в разметке свёрнуты (на мобильных без сдвига макета — CLS); раскрываем на десктопе и при активных фильтрах.
  if (wrap && (!window.matchMedia('(max-width: 860px)').matches || location.search)) wrap.open = true;
  const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').trim();

  // URL → форма
  const p = new URLSearchParams(location.search);
  f('q').value = (p.get('q') || '').slice(0, 80);
  const setSel = (name, v) => { const el = f(name); if ([...el.options].some((o) => o.value === v)) el.value = v; };
  setSel('sub', p.get('sub') || '');
  setSel('brand', p.get('brand') || '');
  setSel('sort', p.get('sort') || 'trunk');
  for (const n of ['min', 'max']) { const v = Number(p.get(n)); if (p.get(n) && Number.isFinite(v) && v >= 0) f(n).value = String(Math.round(v)); }
  for (const n of ['golden', 'noliquid', 'sets']) f(n).checked = p.get(n) === '1';

  let announceTimer = null;
  function apply(updateUrl) {
    const q = norm(f('q').value);
    const sub = f('sub').value, brand = f('brand').value, sort = f('sort').value;
    const min = f('min').value === '' ? null : Number(f('min').value);
    const max = f('max').value === '' ? null : Number(f('max').value);
    const golden = f('golden').checked, noliquid = f('noliquid').checked, sets = f('sets').checked;
    let shown = 0;
    for (const c of cards) {
      const d = c.dataset;
      const usd = Number(d.usd);
      const ok = (!q || d.search.includes(q)) && (!sub || d.sub === sub) && (!brand || d.brand === brand) &&
        (min === null || usd >= min) && (max === null || usd <= max) &&
        (!golden || d.golden === '1') && (!noliquid || d.liquid === '0') && (!sets || d.set === '1');
      c.hidden = !ok;
      if (ok) shown++;
    }
    const sorted = [...cards].sort((a, b) => {
      if (sort === 'price-asc') return Number(a.dataset.usd) - Number(b.dataset.usd) || a.dataset.slug.localeCompare(b.dataset.slug);
      if (sort === 'price-desc') return Number(b.dataset.usd) - Number(a.dataset.usd) || a.dataset.slug.localeCompare(b.dataset.slug);
      return Number(b.dataset.trunk) - Number(a.dataset.trunk) || a.dataset.slug.localeCompare(b.dataset.slug);
    });
    list.append(...sorted);
    empty.hidden = shown !== 0;
    clearTimeout(announceTimer);
    announceTimer = setTimeout(() => { count.textContent = T.count(shown, total); }, 400);
    if (updateUrl) {
      const u = new URLSearchParams();
      if (q) u.set('q', f('q').value.trim());
      if (sub) u.set('sub', sub);
      if (brand) u.set('brand', brand);
      if (min !== null) u.set('min', String(min));
      if (max !== null) u.set('max', String(max));
      if (golden) u.set('golden', '1');
      if (noliquid) u.set('noliquid', '1');
      if (sets) u.set('sets', '1');
      if (sort !== 'trunk') u.set('sort', sort);
      const s = u.toString();
      history.replaceState(null, '', location.pathname + (s ? '?' + s : ''));
      syncLangSwitch();
    }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); apply(true); });
  form.addEventListener('input', () => apply(true));
  form.addEventListener('change', () => apply(true));
  form.addEventListener('reset', () => setTimeout(() => apply(true), 0));
  apply(false);
}

// ---------- product ----------
function dl(rows) {
  return h('dl', { class: 'facts' }, rows.map(([k, v]) => h('div', null, h('dt', { text: k }), h('dd', null, v))));
}

function diagram(dims) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = (tag, a) => { const el = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(a)) el.setAttribute(k, String(v)); return el; };
  const [L, W] = [...dims].sort((a, b) => b - a);
  const k = 4, ox = 10, oy = 10;
  const svg = s('svg', { viewBox: `0 0 ${75 * k + 20} ${50 * k + 20}`, class: 'diagram', role: 'img', 'aria-label': fill(T.diagram, { d: dims.join('×') }) });
  svg.append(s('rect', { x: ox, y: oy, width: 75 * k, height: 50 * k, rx: 10, fill: '#FBF4EF', stroke: '#3B1F2B', 'stroke-width': 2 }));
  svg.append(s('rect', { x: ox + 6, y: oy + 6, width: 30 * k, height: 20 * k, fill: 'none', stroke: '#6E5A62', 'stroke-width': 1.5, 'stroke-dasharray': '6 4' }));
  svg.append(s('rect', { x: ox + 6, y: oy + 6, width: Math.min(L, 75) * k, height: Math.min(W, 50) * k, fill: '#F1D3D3', stroke: '#9E3F57', 'stroke-width': 2 }));
  const t1 = s('text', { x: ox + 75 * k - 8, y: oy + 50 * k - 10, 'text-anchor': 'end', 'font-size': 14, fill: '#3B1F2B' }); t1.textContent = T.suitcase;
  const t2 = s('text', { x: ox + 10, y: oy + 20 * k + 22, 'font-size': 13, fill: '#6E5A62' }); t2.textContent = T.goldenZone;
  svg.append(t1, t2);
  return svg;
}

async function initProduct() {
  const root = document.querySelector('[data-product-root]');
  if (!root) return;
  const slug = new URLSearchParams(location.search).get('slug') || '';
  let data;
  try { data = await loadData(); } catch { return; }
  const it = SLUG_RE.test(slug) ? data.items.find((x) => x.slug === slug) : null;
  const h1 = document.getElementById('p-title');
  if (!it) {
    h1.textContent = T.notFound;
    document.title = fill(T.docTitle, { t: T.notFound });
    root.replaceChildren(h('p', { class: 'notice', text: T.notFoundText }), h('p', null, h('a', { class: 'btn btn-cta', href: 'shop.html', text: T.toShop })));
    return;
  }
  const title = it[`title_${LANG}`];
  const sub = data.subs.find((s) => s.id === it.sub);
  h1.textContent = title;
  document.title = fill(T.docTitle, { t: `${it.brand} ${title}` });
  const crumb = document.getElementById('crumb-cur');
  if (crumb) crumb.textContent = title;

  const fx = data.fx.usd_rub;
  const q = quote(it.price_usd_ref, fx, it.markup_pct);
  const exact = (key, k) => h('span', { 'data-q': key, 'data-fmt': 'exact', text: fmtRub(k, LANG) });

  const priceBox = h('section', { class: 'price-box', 'aria-labelledby': 'h-price', 'data-usd': it.price_usd_ref, 'data-markup': it.markup_pct },
    h('h2', { id: 'h-price' }, T.priceTitle, ' ', fnref(2)),
    h('dl', { class: 'price-split' },
      h('div', null, h('dt', { text: T.goodsUs }), h('dd', null, fmtUsd(it.price_usd_ref, LANG), ' → ', exact('usdrub', q.usdInRubK), h('span', { class: 'fx-at', 'data-fx-at': '' }))),
      h('div', null, h('dt', { text: fill(T.work, { m: it.markup_pct }) }), h('dd', null, exact('work', q.workK))),
      h('div', { class: 'split-total' }, h('dt', { text: T.total }), h('dd', null, exact('goods', q.goodsK))),
      h('div', null, h('dt', { text: T.prepay }), h('dd', null, exact('prepay', q.prepayK), h('span', { class: 'rest', 'data-rest-note': '', text: fill(T.rest, { r: fmtRub(q.restK, LANG) }) }))),
    ),
    h('p', { class: 'excl' }, ...refs(T.excl)),
    it.price_estimated ? h('p', { class: 'muted' }, ...refs(T.estimated)) : null,
  );

  const cta = it.not_in_trunk
    ? h('p', { class: 'notice notice-warn' }, ...refs(T.blocked))
    : h('a', { class: 'btn btn-cta btn-lg', href: `${RUUSA}preorder.html?slug=${encodeURIComponent(it.slug)}&from=bvs` }, T.preorder);

  const liquidNote = it.liquid_ml > 0 && !it.not_in_trunk ? h('p', { class: 'liquid-note' }, ...refs(T.liquid)) : (!it.liquid_ml ? h('p', { class: 'liquid-note' }, T.noLiquid) : null);

  const badges = h('p', { class: 'card-badges' },
    it.not_in_trunk ? h('span', { class: 'badge badge-warn', text: LANG === 'en' ? 'Does not fit the suitcase' : 'Не помещается в чемодан' })
      : it.golden_zone ? h('span', { class: 'badge badge-gold', text: T.golden }) : null,
    it.bundle_qty > 1 ? h('span', { class: 'badge', text: `${T.set} ×${it.bundle_qty}` }) : null,
    sub ? h('span', { class: 'badge', text: sub[LANG] }) : null,
  );

  const dimsTxt = it.dims_cm.join('×');
  const img = h('img', { src: `${BASE}assets/img/p/${it.slug}.svg`, alt: fill(T.imgAlt, { m: T.motif[it.motif] || '', d: dimsTxt }), width: 400, height: 400 });

  const facts = dl([
    [T.dims, `${dimsTxt} ${T.cm}`],
    [T.weight, `${new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU').format(it.weight_kg)} ${T.kg}`],
    [T.liquidMl, it.liquid_ml ? `${it.liquid_ml} ${T.ml}` : T.no],
    [T.golden, it.golden_zone && !it.not_in_trunk ? T.goldenYes : T.goldenNo],
    [T.trunk, `${new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU').format(it.trunk_score)} — ${T.trunkHelp}`],
  ]);

  const important = h('section', { class: 'important', 'aria-labelledby': 'h-imp' },
    h('h2', { id: 'h-imp', text: T.importantTitle }),
    h('ul', null, h('li', null, ...refs(T.n5)), h('li', null, ...refs(T.n8)), h('li', null, ...refs(T.n10))),
    h('p', { class: 'muted small' }, ...refs((LANG === 'en' ? 'Footnotes for this item: ' : 'Сноски к позиции: ') + it.footnotes.map((n) => `*${n}`).join(' '))),
  );

  root.replaceChildren(
    h('article', { class: 'product' },
      h('div', { class: 'product-media' }, img),
      h('div', { class: 'product-info' },
        h('p', { class: 'product-brand', text: it.brand }),
        badges,
        h('p', { class: 'product-desc', text: it[`desc_${LANG}`] }),
        priceBox,
        h('div', { class: 'product-actions' }, cta, favButton(it.slug, title)),
        h('p', { class: 'partner-note' }, ...refs(T.preorderNote)),
        liquidNote,
      ),
    ),
    important,
    h('section', { class: 'trunk', 'aria-labelledby': 'h-trunk' }, h('h2', { id: 'h-trunk', text: T.trunkTitle }), h('div', { class: 'trunk-grid' }, facts, diagram(it.dims_cm))),
    h('section', { class: 'timing', 'aria-labelledby': 'h-time' },
      h('h2', { id: 'h-time', text: T.timingTitle }),
      h('p', null, ...refs(T.timing)),
      h('ul', { class: 'link-row', role: 'list' },
        h('li', null, h('a', { class: 'btn btn-ghost', href: `${RUUSA}flights.html`, text: T.flights })),
        h('li', null, h('a', { class: 'btn btn-ghost', href: `${RUUSA}delivery.html`, text: T.delivery })),
        h('li', null, h('a', { class: 'btn btn-ghost', href: `${RUUSA}track.html`, text: T.track })),
      ),
      sub ? h('p', null, h('a', { href: `shop.html?sub=${sub.id}`, text: fill(T.more, { s: sub[LANG] }) })) : null,
    ),
  );
  applyPrices(root);
}

// ---------- favorites page ----------
function renderFavorites() {
  const list = document.querySelector('[data-fav-list]');
  if (!list) return;
  const l = favs.list();
  let n = 0;
  for (const li of list.querySelectorAll('li.card')) { const on = l.includes(li.dataset.slug); li.hidden = !on; if (on) n++; }
  document.getElementById('fav-empty').hidden = n > 0;
  document.getElementById('fav-clear').hidden = n === 0;
  document.getElementById('fav-count').textContent = n ? T.favCount(n) : '';
}
function initFavorites() {
  if (!document.querySelector('[data-fav-list]')) return;
  document.getElementById('fav-clear').addEventListener('click', () => {
    store.del('favs');
    for (const b of document.querySelectorAll('[data-fav]')) { b.setAttribute('aria-pressed', 'false'); b.querySelector('.fav-icon').textContent = '♡'; }
    renderFavorites();
  });
  renderFavorites();
}

// ---------- language switch keeps the query (product.html?slug=…, shop filters) ----------
function syncLangSwitch() {
  for (const a of document.querySelectorAll('[data-lang-switch]')) {
    const base = a.getAttribute('href').split('?')[0];
    a.setAttribute('href', base + location.search);
  }
}

// ---------- boot ----------
syncLangSwitch();
decorateCards();
if (PAGE === 'shop') initShop();
if (PAGE === 'favorites') initFavorites();
const productReady = PAGE === 'product' ? initProduct() : Promise.resolve();
productReady.then(initFx);
