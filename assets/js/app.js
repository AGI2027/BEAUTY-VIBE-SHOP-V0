// Beauty Vibe. Ванильный JS без зависимостей.
// DOM строится только через createElement/textContent (без HTML-строк).
import { quote, parseFx, fmtRub, fmtRubApprox, fmtUsd, fmtFx, fmtDate } from './pricing.js';
import { PUBLIC_API, LEADS_API, LINKS, TIMEOUT_MS } from './config.js';
import { validateContacts, legacyContact, CONTACT_ERR, REQUIRED_CHANNELS } from './contacts.js';
import { initChat } from './chat.js';
import { initShare, initChannels } from './extras.js';
import { initTools, decorateCompare } from './tools.js';

const LANG = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'ru';
const BASE = document.body.dataset.base || '';
const PAGE = document.body.dataset.page || '';
const FX_URL = PUBLIC_API + '/fx';
const FX_TIMEOUT_MS = TIMEOUT_MS;
const KEY = 'bvs:v0:';
const RUUSA = 'https://agi2027.github.io/RUUSA-SHOP-V0/' + (LANG === 'en' ? 'en/' : '');

// Адреса API и каналов — только в assets/js/config.js.
const LEADS_URL = LEADS_API;
const LEAD_TIMEOUT_MS = 15000;
const TG_BOT = LINKS.telegram;
const SOURCE = document.body.dataset.source || 'bv_site';

const T = {
  ru: {
    fav: 'В избранное', favOn: 'В избранном',
    fxLive: 'Курс ЦБ РФ: {fx} ₽ за $1 на {date}',
    fxStale: 'Курс ЦБ РФ: {fx} ₽ за $1 на {date} — ориентир',
    fxFallback: 'Курс ЦБ РФ: {fx} ₽ за $1 на {date}',
    notFound: 'Выберите товар на витрине', notFoundText: 'Эта ссылка устарела. Вся полка — на витрине, а менеджер поможет найти нужный товар.',
    toShop: 'Перейти в витрину',
    priceTitle: 'Цена — ориентир',
    goodsUs: 'Цена в магазине США', work: 'Сервис RUUSA ({m}%)', total: 'Итого за товар', prepay: 'Предоплата 50%',
    rest: 'остаток {r} — при получении',
    fxAt: 'по курсу ЦБ РФ {fx} ₽ за $1 на {date}',
    delivery: 'Доставка по РФ оплачивается отдельно по тарифу СДЭК или Авито Доставки.',
    estimated: 'Точную цену в США менеджер подтвердит в заявке.',
    order: 'Заказать', orderTg: 'Заказать в Telegram',
    orderNote: 'Заказ выкупается в США под вас — менеджер подтвердит состав и сумму.',
    special: 'Салонный формат — менеджер подберёт удобный вариант доставки.',
    liquid: 'Флакон {ml} мл — упакуем бережно.',
    solid: 'Сухая текстура — легко упаковать и быстро отправить.',
    factsTitle: 'Параметры',
    dims: 'Размер упаковки', weight: 'Вес', liquidMl: 'Объём', golden: 'Компактный формат',
    cm: 'см', kg: 'кг', ml: 'мл', solidShort: 'сухая текстура',
    goldenYes: 'да — до 2 кг и 30×20×10 см', goldenNo: 'стандартный',
    detailsTitle: 'Сроки и детали',
    manager: 'Все подробности уточняйте у менеджера.', leadBtn: 'Оставить заявку', tgBtn: 'Написать в Telegram', ask: 'Спросить Руслана', share: 'Поделиться',
    track: 'Статус заказа', deliveryLink: 'Доставка по РФ (RUUSA)',
    more: 'Ещё в разделе «{s}»', set: 'Набор', imgAlt: 'Иллюстрация: {m}, {d} см',
    motif: { bottle: 'флакон', compact: 'компактная пудреница', jar: 'баночка', tube: 'тюбик', lipstick: 'помада' },
    count: (n, t) => `Показано: ${n} из ${t}`,
    favCount: (n) => `В избранном: ${n}`,
    docTitle: '{t} — Beauty Vibe',
    lead: {
      product: 'Товар: {t}',
      what: 'Опишите товар чуть подробнее — от 3 символов.',
      email: 'Проверьте email — например, name@example.com.',
      sending: 'Отправляем…',
      server: 'Проверьте данные и отправьте ещё раз. Подсказка сервера: {d}',
      busy: 'Слишком много заявок подряд — отправьте ещё раз через минуту или напишите нам в чат.',
      network: 'Сервер заявок переподключается. Отправьте ещё раз через минуту — или напишите нам в чат или другой удобный канал.',
      okTitle: 'Заявка принята',
      dupTitle: 'Заявка уже у менеджера',
      code: 'Код заявки: {c}',
      ok: 'Менеджер свяжется с вами.',
      dup: 'Эта заявка уже передана менеджеру. Менеджер свяжется с вами.',
      tg2: 'Продолжить в Telegram',
      track: 'Отследить',
      chat: 'Продолжить в чате с Русланом',
      chatText: 'Здравствуйте! Моя заявка {c}.',
      again: 'Оставить ещё одну заявку',
    },
  },
  en: {
    fav: 'Add to favorites', favOn: 'In favorites',
    fxLive: 'Bank of Russia rate: {fx} RUB per $1 as of {date}',
    fxStale: 'Bank of Russia rate: {fx} RUB per $1 as of {date} — estimate',
    fxFallback: 'Bank of Russia rate: {fx} RUB per $1 as of {date}',
    notFound: 'Pick an item in the shop', notFoundText: 'This link is out of date. The full shelf is in the shop, and a manager is happy to help you find any item.',
    toShop: 'Go to the shop',
    priceTitle: 'Price estimate',
    goodsUs: 'U.S. store price', work: 'RUUSA service ({m}%)', total: 'Item total', prepay: '50% prepayment',
    rest: 'remaining {r} due on delivery',
    fxAt: 'at the Bank of Russia rate of {fx} RUB per $1 as of {date}',
    delivery: 'Shipping in Russia is paid separately at the CDEK or Avito Delivery rate.',
    estimated: 'Your manager confirms the exact U.S. price in the request.',
    order: 'Order', orderTg: 'Order on Telegram',
    orderNote: 'The item is bought in the U.S. for you — your manager confirms the items and the total.',
    special: 'Salon size — your manager will suggest a convenient shipping option.',
    liquid: '{ml} ml bottle — packed with care.',
    solid: 'Solid texture — easy to pack and quick to ship.',
    factsTitle: 'Details',
    dims: 'Package size', weight: 'Weight', liquidMl: 'Volume', golden: 'Compact size',
    cm: 'cm', kg: 'kg', ml: 'ml', solidShort: 'solid texture',
    goldenYes: 'yes — up to 2 kg and 30×20×10 cm', goldenNo: 'standard',
    detailsTitle: 'Timing and details',
    manager: 'Your manager will share all the details.', leadBtn: 'Send a request', tgBtn: 'Message us on Telegram', ask: 'Ask Ruslan', share: 'Share',
    track: 'Order status', deliveryLink: 'Shipping in Russia (RUUSA)',
    more: 'More in {s}', set: 'Set', imgAlt: 'Illustration: {m}, {d} cm',
    motif: { bottle: 'a bottle', compact: 'a compact', jar: 'a jar', tube: 'a tube', lipstick: 'a lipstick' },
    count: (n, t) => `Showing ${n} of ${t}`,
    favCount: (n) => `Favorites: ${n}`,
    docTitle: '{t} — Beauty Vibe',
    lead: {
      product: 'Item: {t}',
      what: 'Please describe the item in a bit more detail — at least 3 characters.',
      email: 'Please check your email — for example, name@example.com.',
      sending: 'Sending…',
      server: 'Please check the details and send again. Server hint: {d}',
      busy: 'Lots of requests in a row — send again in a minute or message us in chat.',
      network: 'The request server is reconnecting. Send again in a minute — or message us in chat or any other channel.',
      okTitle: 'Request received',
      dupTitle: 'Your request is already with a manager',
      code: 'Request code: {c}',
      ok: 'A manager will contact you.',
      dup: 'This request has already reached a manager. A manager will contact you.',
      tg2: 'Continue on Telegram',
      track: 'Track',
      chat: 'Continue in chat with Ruslan',
      chatText: 'Hello! My request is {c}.',
      again: 'Send another request',
    },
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
  const txt = fill(tpl, { fx: fmtFx(fxState.fx4, LANG), date: fmtDate(fxState.date, LANG) });
  for (const el of document.querySelectorAll('[data-fx-status]')) { el.textContent = txt; el.dataset.mode = fxState.mode; }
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
  for (const el of root.querySelectorAll('[data-fx-at]')) el.textContent = ' ' + fill(T.fxAt, { fx: fmtFx(fxState.fx4, LANG), date: fmtDate(fxState.date, LANG) });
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
    actions.append(favButton(li.dataset.slug, title), ' ', decorateCompare(li.dataset.slug, title));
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

function managerNote() {
  return h('div', { class: 'manager-note' },
    h('p', null, h('strong', { text: T.manager })),
    h('p', { class: 'manager-actions' },
      h('a', { class: 'btn btn-cta', href: '#lead', 'data-lead-open': '', text: T.leadBtn }), ' ',
      h('button', { type: 'button', class: 'btn btn-ghost', 'data-chat-open': '', text: T.ask }), ' ',
      h('a', { class: 'btn btn-tg', href: `${TG_BOT}?start=${encodeURIComponent(SOURCE)}`, text: T.tgBtn })));
}

async function initProduct() {
  const root = document.querySelector('[data-product-root]');
  if (!root) return;
  const staticSlug = root.dataset.slug || '';
  const qSlug = new URLSearchParams(location.search).get('slug') || '';
  // Старые ссылки product.html?slug=… ведут на статическую карточку item-<slug>.html (её индексируют поисковики).
  const slug = staticSlug || qSlug;
  let data;
  try { data = await loadData(); } catch { return; } // без данных остаётся статическая карточка
  const it = SLUG_RE.test(slug) ? data.items.find((x) => x.slug === slug) : null;
  if (it && !staticSlug) { location.replace(`item-${it.slug}.html${location.hash}`); return; }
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
    h('h2', { id: 'h-price', text: T.priceTitle }),
    h('dl', { class: 'price-split' },
      h('div', null, h('dt', { text: T.goodsUs }), h('dd', null, fmtUsd(it.price_usd_ref, LANG), ' → ', exact('usdrub', q.usdInRubK), h('span', { class: 'fx-at', 'data-fx-at': '' }))),
      h('div', null, h('dt', { text: fill(T.work, { m: it.markup_pct }) }), h('dd', null, exact('work', q.workK))),
      h('div', { class: 'split-total' }, h('dt', { text: T.total }), h('dd', null, exact('goods', q.goodsK))),
      h('div', null, h('dt', { text: T.prepay }), h('dd', null, exact('prepay', q.prepayK), h('span', { class: 'rest', 'data-rest-note': '', text: fill(T.rest, { r: fmtRub(q.restK, LANG) }) }))),
    ),
    h('p', { class: 'excl', text: T.delivery }),
    it.price_estimated ? h('p', { class: 'muted', text: T.estimated }) : null,
  );

  const orderBtn = h('a', { class: 'btn btn-cta btn-lg', href: '#lead', 'data-order': it.slug, 'data-title': `${it.brand} ${title}`, 'data-usd': it.price_usd_ref, 'data-cat': it.cat, text: T.order });
  const tgBtn = h('a', { class: 'btn btn-tg btn-lg', href: `${TG_BOT}?start=${encodeURIComponent('prod_' + it.slug)}`, text: T.orderTg });

  const note = it.not_in_trunk ? T.special : it.liquid_ml > 0 ? fill(T.liquid, { ml: it.liquid_ml }) : T.solid;

  const badges = h('p', { class: 'card-badges' },
    it.golden_zone && !it.not_in_trunk ? h('span', { class: 'badge badge-gold', text: T.golden }) : null,
    it.bundle_qty > 1 ? h('span', { class: 'badge', text: `${T.set} ×${it.bundle_qty}` }) : null,
    sub ? h('span', { class: 'badge', text: sub[LANG] }) : null,
  );

  const dimsTxt = it.dims_cm.join('×');
  const img = h('img', { src: `${BASE}assets/img/p/${it.slug}.svg`, alt: fill(T.imgAlt, { m: T.motif[it.motif] || '', d: dimsTxt }), width: 400, height: 400 });
  const nf = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU');
  const facts = dl([
    [T.dims, `${dimsTxt} ${T.cm}`],
    [T.weight, `${nf.format(it.weight_kg)} ${T.kg}`],
    [T.liquidMl, it.liquid_ml ? `${it.liquid_ml} ${T.ml}` : T.solidShort],
    [T.golden, it.golden_zone && !it.not_in_trunk ? T.goldenYes : T.goldenNo],
  ]);

  root.replaceChildren(
    h('article', { class: 'product' },
      h('div', { class: 'product-media' }, img),
      h('div', { class: 'product-info' },
        h('p', { class: 'product-brand', text: it.brand }),
        badges,
        h('p', { class: 'product-desc', text: it[`desc_${LANG}`] }),
        priceBox,
        h('div', { class: 'product-actions' }, orderBtn, tgBtn, favButton(it.slug, title)),
        h('p', { class: 'product-extra' },
          h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'data-chat-open': '', 'data-chat-text': `${it.brand} ${title}`, text: T.ask }), ' ',
          h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'data-share': '', 'data-share-title': `${it.brand} ${title}`, text: T.share }), ' ',
          decorateCompare(it.slug, `${it.brand} ${title}`)),
        h('p', { class: 'partner-note', text: T.orderNote }),
        h('p', { class: 'liquid-note', text: note }),
      ),
    ),
    h('section', { class: 'trunk', 'aria-labelledby': 'h-facts' }, h('h2', { id: 'h-facts', text: T.factsTitle }), facts),
    h('section', { class: 'timing', 'aria-labelledby': 'h-time' },
      h('h2', { id: 'h-time', text: T.detailsTitle }),
      managerNote(),
      h('ul', { class: 'link-row', role: 'list' },
        h('li', null, h('a', { class: 'btn btn-ghost', href: `${RUUSA}delivery.html`, text: T.deliveryLink })),
        h('li', null, h('a', { class: 'btn btn-ghost', href: 'track.html', text: T.track })),
      ),
      sub ? h('p', null, h('a', { href: `shop.html?sub=${sub.id}`, text: fill(T.more, { s: sub[LANG] }) })) : null,
    ),
  );
  applyPrices(root);
  initShare(root);
  // Ссылка Telegram в форме заявки ведёт сразу к товару.
  const formTg = document.querySelector('[data-lead-form] .btn-tg');
  if (formTg) formTg.setAttribute('href', `${TG_BOT}?start=${encodeURIComponent('prod_' + it.slug)}`);
}

// ---------- lead form (заявка → POST {HUB}/leads; адрес — config.js) ----------
function detailText(detail) {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) return detail.map((x) => (x && x.msg) || '').filter(Boolean).join('; ');
  return '';
}

/** Пара «способ связи + ник или номер» → поле канала (telegram / whatsapp / max / phone). */
export function contactFromPair(channel, contact) {
  const ch = REQUIRED_CHANNELS.includes(channel) ? channel : 'telegram';
  return { [ch]: String(contact || '') };
}

/** Поля формы → тело заявки. Каналы: telegram / whatsapp / max / phone (хотя бы один), email — по желанию. */
export function buildLeadBody(v) {
  const what = String(v.what || '').trim();
  const errors = {};
  if (what.length < 3 || what.length > 1000) errors.what = true;
  const r = validateContacts(v);
  if (!r.ok) {
    if (r.errors.group) errors.contacts = 'group';
    for (const k of Object.keys(r.errors)) if (k !== 'group') errors[k] = r.errors[k];
  }
  if (Object.keys(errors).length) return { errors };
  const body = { what, ...r.contacts, ...legacyContact(r.contacts), consent: true, source: v.source || SOURCE, website: v.website || '' };
  const name = String(v.name || '').trim().slice(0, 60);
  if (name) body.name = name;
  if (v.category) body.category = v.category;
  if (v.product_slug && SLUG_RE.test(v.product_slug)) {
    body.product_slug = v.product_slug;
    const usd = Number(v.price_usd);
    if (Number.isFinite(usd) && usd > 0) body.price_usd = usd;
  }
  return { body };
}

function initLeadForm() {
  const form = document.querySelector('[data-lead-form]');
  if (!form) return;
  const section = form.closest('section');
  const success = section.querySelector('[data-lead-success]');
  const msg = form.querySelector('[data-lead-msg]');
  const btn = form.querySelector('[data-lead-submit]');
  const productP = form.querySelector('[data-lead-product]');
  const el = (n) => form.elements.namedItem(n);
  let autoWhat = '';
  let busy = false;

  const setMsg = (text, kids) => { msg.replaceChildren(text || ''); if (kids) msg.append(' ', kids); msg.hidden = !text; };
  const mark = (names) => { for (const n of ['contact', 'what']) { const x = el(n); if (x) x.setAttribute('aria-invalid', names.includes(n) ? 'true' : 'false'); } };
  form.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') { mark([]); setMsg(''); } });

  // «Заказать» на карточке/в товаре: подставляем товар и открываем форму.
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-order]');
    if (!a) return;
    e.preventDefault();
    el('product_slug').value = a.dataset.order;
    el('price_usd').value = a.dataset.usd || '';
    el('category').value = a.dataset.cat || '';
    const what = el('what');
    if (!what.value.trim() || what.value === autoWhat) { autoWhat = a.dataset.title || a.dataset.order; what.value = autoWhat; }
    productP.textContent = fill(T.lead.product, { t: a.dataset.title || a.dataset.order });
    productP.hidden = false;
    showForm();
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    what.focus({ preventScroll: true });
  });

  function showForm() { success.hidden = true; form.hidden = false; }

  function showSuccess(code, duplicate) {
    const L = T.lead;
    const tg = `${TG_BOT}?start=${encodeURIComponent(code)}`;
    const codes = store.get('codes', []);
    if (Array.isArray(codes) && !codes.includes(code)) store.set('codes', [code, ...codes].slice(0, 10));
    success.replaceChildren(
      h('h3', { text: duplicate ? L.dupTitle : L.okTitle }),
      h('p', { class: 'lead-code' }, fill(L.code, { c: '' }), h('strong', { 'data-lead-code': '', text: code })),
      h('p', { text: duplicate ? L.dup : L.ok }),
      h('p', { class: 'form-actions' },
        h('a', { class: 'btn btn-cta', href: `${BASE}track.html?code=${encodeURIComponent(code)}`, 'data-lead-track': '', text: L.track }), ' ',
        h('button', { type: 'button', class: 'btn btn-ghost', 'data-chat-open': '', 'data-chat-text': fill(L.chatText, { c: code }), text: L.chat }), ' ',
        h('a', { class: 'btn btn-tg', href: tg, 'data-lead-tg': '', text: L.tg2 }), ' ',
        h('button', { type: 'button', class: 'btn btn-ghost', 'data-lead-again': '', text: L.again })),
    );
    success.dataset.duplicate = duplicate ? '1' : '0';
    success.querySelector('[data-lead-again]').addEventListener('click', () => {
      form.reset(); productP.hidden = true; autoWhat = '';
      for (const n of ['product_slug', 'price_usd']) el(n).value = '';
      el('category').value = form.dataset.category || '';
      showForm(); el('what').focus();
    });
    form.hidden = true;
    success.hidden = false;
    success.focus();
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const L = T.lead;
    const v = {};
    for (const n of ['what', 'name', 'website', 'category', 'product_slug', 'price_usd']) v[n] = el(n) ? el(n).value : '';
    // Форма — 4 поля: способ связи (select) + ник или номер; переносим пару в поле канала.
    Object.assign(v, contactFromPair(el('channel') ? el('channel').value : 'telegram', el('contact') ? el('contact').value : ''));
    v.source = form.dataset.source || SOURCE;
    const { body, errors } = buildLeadBody(v);
    if (errors) {
      const E = CONTACT_ERR[LANG];
      if (errors.what) { mark(['what']); setMsg(L.what); el('what').focus(); return; }
      if (errors.contacts) { mark(['contact']); setMsg(E.group); el('contact').focus(); return; }
      const bad = REQUIRED_CHANNELS.find((k) => errors[k]);
      if (bad) { mark(['contact']); setMsg(E[bad] || E.group); el('contact').focus(); return; }
    }
    mark([]);
    busy = true; btn.disabled = true; const label = btn.textContent; btn.textContent = L.sending; setMsg('');
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), LEAD_TIMEOUT_MS);
    const fallback = () => { const d = h('span', { 'data-channels': form.dataset.source || SOURCE }); return d; };
    try {
      const r = await fetch(LEADS_URL, { method: 'POST', credentials: 'omit', mode: 'cors', cache: 'no-store', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) });
      let j = null;
      try { j = await r.json(); } catch { j = null; }
      if (r.ok && j && typeof j.code === 'string' && /^L-[A-Z0-9]{4,12}$/.test(j.code)) { showSuccess(j.code, j.duplicate === true); return; }
      if (r.status === 429) { setMsg(L.busy, fallback()); initChannels(msg); return; }
      const d = j ? detailText(j.detail) : '';
      setMsg(d && r.status === 422 ? fill(L.server, { d }) : L.network, fallback()); initChannels(msg);
    } catch {
      setMsg(L.network, fallback()); initChannels(msg);
    } finally {
      clearTimeout(timer); busy = false; btn.disabled = false; btn.textContent = label;
    }
  });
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

// ---------- PWA: офлайн-оболочка (sw.js в корне сайта; network-first) ----------
function registerSw() {
  if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || location.hostname === 'localhost')) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(new URL('../../sw.js', import.meta.url), { scope: new URL('../../', import.meta.url).pathname }).catch(() => {});
  });
}

// ---------- boot ----------
registerSw();
syncLangSwitch();
decorateCards();
initLeadForm();
initChat();
initShare();
initChannels();
initTools({ store, loadData, lang: LANG, base: BASE, page: PAGE });
if (PAGE === 'shop') initShop();
if (PAGE === 'favorites') initFavorites();
const productReady = PAGE === 'product' ? initProduct() : Promise.resolve();
productReady.then(initFx);
