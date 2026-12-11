// Beauty Vibe · инструменты сайта: калькулятор, статус заказа + ближайший рейс, сравнение товаров, поиск по FAQ.
// Без зависимостей; DOM — только createElement/textContent. Адреса API — из config.js.
// Сайт самодостаточен: при недоступном бэкенде — локальный расчёт, понятное сообщение и запасные каналы.
import { PUBLIC_API, HUB_API, TIMEOUT_MS } from './config.js';
import { quote, fmtRub, fmtRubApprox, fmtUsd } from './pricing.js';
import { initChannels } from './extras.js';
import { chooseRoute, detectStore, routeCatFor, linkCalcQuery } from './route.js';

const LANG = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'ru';
const T = {
  ru: {
    cmp: 'Сравнить', cmpOn: 'В сравнении', full: 'В сравнении уже 4 товара — уберите один, чтобы добавить новый.',
    added: 'Добавлено в сравнение: {t}', removed: 'Убрано из сравнения: {t}',
    goods: 'Цена в США по курсу ЦБ', work: 'Сервис RUUSA ({m}%)', total: 'Итого за товар, ориентир', prepay: 'Предоплата 50%', rest: 'При получении',
    srv: 'Сервер RUUSA: итого {g}, предоплата {p}.', fxAt: 'Курс ЦБ РФ: {fx} ₽ за $1.',
    calcWhat: 'Расчёт на сайте: товар за {usd}, раздел «{sub}». Ориентир {g}.',
    order: 'Оформить заявку с этим расчётом',
    trBad: 'Проверьте код: L-XXXXXX или RU-XXXXXX.', trLoading: 'Загружаем статус…', trStatus: 'Статус:', trCode: 'Код {c}',
    trNotFound: 'Код пока не найден. Проверьте его или спросите Руслана в чате.',
    trOffline: 'Сервер статусов сейчас не отвечает. Попробуйте через минуту — или напишите нам в удобный канал.',
    trRate: 'Слишком много запросов подряд — попробуйте через минуту.', trHistory: 'История', trRecent: 'Ваши коды:',
    flDate: 'Вылет из США: {d}', flRoute: 'США → Москва, затем СДЭК или Авито Доставка по России.', flLive: 'Дата из расписания RUUSA.',
    flFallback: 'Рейсы 2–4 раза в месяц — менеджер назовёт ближайшую дату.',
    cEmpty: 'Пока пусто — нажмите «Сравнить» на карточке товара.', cRemove: 'Убрать', cItem: 'Товар', cBrand: 'Бренд', cSub: 'Раздел',
    cPrice: 'Цена в США', cRub: 'Итого, ориентир', cVol: 'Объём', cWeight: 'Вес', cDims: 'Размер упаковки', cGolden: 'Компактный формат',
    cOrder: 'Заказать', yes: 'да', no: '—', ml: 'мл', kg: 'кг', cm: 'см', solid: 'сухая текстура',
    faqCount: 'Найдено: {n}',
    rPick: { courier: 'Рекомендуем: курьер', parcel: 'Рекомендуем: посылка', manager: 'Маршрут подберёт менеджер' },
    rWhy: { cheaper_courier: 'Для такого веса и стоимости курьерская доставка выходит выгоднее.',
      cheaper_parcel: 'Для небольшой покупки посылка выходит выгоднее и приходит в пункт выдачи в вашем городе.',
      faster: 'Варианты почти равны по цене — выбираем тот, что приедет быстрее.', only_courier: 'Такой товар удобнее всего привезти с курьером.',
      only_parcel: 'Для такого веса или размера удобнее отправить посылкой.', manual: 'Для этого товара менеджер подберёт лучший способ доставки — оставьте заявку.' },
    rCourier: 'Курьер', rParcel: 'Посылка', rAsk: 'по запросу у менеджера', rChosen: 'выбрано',
    rNote: 'Ориентир стоимости доставки из США. Точный расчёт — у менеджера.', rBad: 'Укажите вес числом — покажем лучший маршрут.',
    rCfgNone: 'Маршрут доставки подскажет менеджер по заявке.', rWeight: 'Расчётный вес: {w} кг.',
    stFound: 'Магазин: {name}. Подставили раздел «{sub}» и типичный вес {kg} кг — поправьте, если нужно.',
    stFoundOther: 'Магазин: {name}. Для товаров не из бьюти-раздела удобнее калькулятор RUUSA, но расчёт покажем и здесь.',
    stUnknown: 'Магазин: {host}. Менеджер посмотрит ссылку лично — укажите цену и вес.',
    leadRoute: ' Маршрут: {r}.', leadUrl: ' Ссылка: {u}', lcBad: 'Вставьте ссылку целиком, например https://www.sephora.com/…',
    lcFound: 'Магазин: {name} — открываем калькулятор.',
  },
  en: {
    cmp: 'Compare', cmpOn: 'Comparing', full: 'You already compare 4 items — remove one to add another.',
    added: 'Added to comparison: {t}', removed: 'Removed from comparison: {t}',
    goods: 'U.S. price at the Bank of Russia rate', work: 'RUUSA service ({m}%)', total: 'Item total, estimate', prepay: '50% prepayment', rest: 'On delivery',
    srv: 'RUUSA server: total {g}, prepayment {p}.', fxAt: 'Bank of Russia rate: {fx} RUB per $1.',
    calcWhat: 'Site quote: item at {usd}, category “{sub}”. Estimate {g}.',
    order: 'Place a request with this quote',
    trBad: 'Please check the code: L-XXXXXX or RU-XXXXXX.', trLoading: 'Loading status…', trStatus: 'Status:', trCode: 'Code {c}',
    trNotFound: 'We could not find this code yet. Check it or ask Ruslan in chat.',
    trOffline: 'The status server is not responding right now. Try again in a minute — or message us in any channel.',
    trRate: 'Too many requests in a row — try again in a minute.', trHistory: 'History', trRecent: 'Your codes:',
    flDate: 'Departs the U.S.: {d}', flRoute: 'U.S. → Moscow, then CDEK or Avito Delivery across Russia.', flLive: 'Date from the RUUSA schedule.',
    flFallback: 'Flights run 2–4 times a month — your manager will share the next date.',
    cEmpty: 'Nothing here yet — tap Compare on any item card.', cRemove: 'Remove', cItem: 'Item', cBrand: 'Brand', cSub: 'Category',
    cPrice: 'U.S. price', cRub: 'Total, estimate', cVol: 'Volume', cWeight: 'Weight', cDims: 'Package size', cGolden: 'Compact size',
    cOrder: 'Order', yes: 'yes', no: '—', ml: 'ml', kg: 'kg', cm: 'cm', solid: 'solid texture',
    faqCount: 'Found: {n}',
    rPick: { courier: 'We recommend: courier', parcel: 'We recommend: parcel', manager: 'Your manager will choose the route' },
    rWhy: { cheaper_courier: 'For this weight and price, courier delivery works out cheaper.',
      cheaper_parcel: 'For a small purchase a parcel works out cheaper and arrives at a pickup point in your city.',
      faster: 'Both options cost about the same, so we pick the faster one.', only_courier: 'This item is best brought by our courier.',
      only_parcel: 'For this weight or size a parcel is the better fit.', manual: 'For this item your manager will find the best shipping option, so send a request.' },
    rCourier: 'Courier', rParcel: 'Parcel', rAsk: 'on request from your manager', rChosen: 'selected',
    rNote: 'An estimate of shipping from the U.S. Your manager gives the exact figure.', rBad: 'Enter the weight as a number to see the best route.',
    rCfgNone: 'Your manager will suggest the shipping route from your request.', rWeight: 'Chargeable weight: {w} kg.',
    stFound: 'Store: {name}. We filled in the “{sub}” category and a typical weight of {kg} kg; adjust if needed.',
    stFoundOther: 'Store: {name}. For non-beauty items the RUUSA calculator fits better, but we show an estimate here too.',
    stUnknown: 'Store: {host}. Your manager will review the link in person; add the price and weight.',
    leadRoute: ' Route: {r}.', leadUrl: ' Link: {u}', lcBad: 'Paste the full link, e.g. https://www.sephora.com/…',
    lcFound: 'Store: {name}. Opening the calculator.',
  },
}[LANG];

// Этапы: заявки бот-хаба (L-…) и заказа витрины (RU-…).
const NAMES = {
  ru: { new: 'Новая', taken: 'В работе у менеджера', contacted: 'Менеджер на связи', quoted: 'Расчёт отправлен', won: 'Оформлен заказ',
    paid: 'Предоплата получена', bought: 'Товар выкуплен в США', shipped: 'Передан перевозчику', arrived: 'Прибыл в Россию', sent_ru: 'Передан в СДЭК',
    done: 'Получен', accepted: 'Принят клиентом', prepaid: 'Оплачено 50%', in_transit: 'В пути (рейс)', customs: 'Оформление ввоза',
    in_moscow: 'В Москве', delivery_paid: 'Доставка оплачена', lost: 'Закрыта', duplicate: 'Объединена с другой заявкой' },
  en: { new: 'New', taken: 'With a manager', contacted: 'Manager in touch', quoted: 'Quote sent', won: 'Order placed',
    paid: 'Prepayment received', bought: 'Purchased in the U.S.', shipped: 'Shipped', arrived: 'Arrived in Russia', sent_ru: 'Handed to CDEK',
    done: 'Delivered', accepted: 'Accepted', prepaid: '50% paid', in_transit: 'In transit (flight)', customs: 'Import clearance',
    in_moscow: 'In Moscow', delivery_paid: 'Delivery paid', lost: 'Closed', duplicate: 'Merged with another request' },
}[LANG];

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
const SLUG_RE = /^[a-z0-9-]{3,64}$/;

/** fetch JSON с таймаутом; ошибки → {kind}. */
async function getJson(url, { method = 'GET', body } = {}) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(url, { method, credentials: 'omit', mode: 'cors', cache: 'no-store', signal: ctl.signal,
      headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 404) throw Object.assign(new Error('notfound'), { kind: 'notfound' });
    if (r.status === 429) throw Object.assign(new Error('rate'), { kind: 'rate' });
    if (!r.ok) throw Object.assign(new Error('server'), { kind: 'server' });
    return await r.json();
  } catch (e) {
    if (e && e.kind) throw e;
    throw Object.assign(new Error('network'), { kind: e && e.name === 'AbortError' ? 'timeout' : 'network' });
  } finally { clearTimeout(timer); }
}

let ctx = { store: null, loadData: null, base: '' };

// ---------- live-region уведомления ----------
let toastTimer = null;
function toast(text) {
  let t = document.querySelector('[data-bv-toast]');
  if (!t) { t = h('div', { class: 'bv-toast', role: 'status', 'aria-live': 'polite', 'data-bv-toast': '' }); document.body.append(t); }
  t.textContent = text; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 3500);
}

// ---------- сравнение (localStorage bvs:v0:compare, до 4 товаров) ----------
const MAX_CMP = 4;
const cmp = {
  list() { const v = ctx.store ? ctx.store.get('compare', []) : []; return Array.isArray(v) ? v.filter((s) => typeof s === 'string' && SLUG_RE.test(s)).slice(0, MAX_CMP) : []; },
  set(l) { if (ctx.store) ctx.store.set('compare', l.slice(0, MAX_CMP)); },
};
function syncCmpButtons() {
  const l = cmp.list();
  for (const b of document.querySelectorAll('[data-cmp]')) {
    const on = l.includes(b.dataset.cmp);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.querySelector('.cmp-label').textContent = on ? T.cmpOn : T.cmp;
  }
}
/** Кнопка «Сравнить» для карточки/товара. */
export function decorateCompare(slug, title) {
  const btn = h('button', { type: 'button', class: 'btn-fav btn-cmp', 'aria-pressed': 'false', 'data-cmp': slug },
    h('span', { class: 'fav-icon', 'aria-hidden': 'true', text: '⇄' }), ' ', h('span', { class: 'cmp-label', text: T.cmp }), h('span', { class: 'sr-only', text: ` — ${title}` }));
  btn.addEventListener('click', () => {
    const l = cmp.list(); const i = l.indexOf(slug);
    if (i >= 0) { l.splice(i, 1); toast(fill(T.removed, { t: title })); } else if (l.length >= MAX_CMP) { toast(T.full); return; } else { l.push(slug); toast(fill(T.added, { t: title })); }
    cmp.set(l); syncCmpButtons();
    if (document.querySelector('[data-compare-out]')) renderCompare();
  });
  queueMicrotask(syncCmpButtons);
  return btn;
}

async function renderCompare() {
  const out = document.querySelector('[data-compare-out]');
  const empty = document.querySelector('[data-compare-empty]');
  const clear = document.querySelector('[data-compare-clear]');
  let data;
  try { data = await ctx.loadData(); } catch { return; }
  const items = cmp.list().map((s) => data.items.find((x) => x.slug === s)).filter(Boolean);
  empty.hidden = items.length > 0; clear.hidden = items.length === 0;
  if (!items.length) { out.replaceChildren(); return; }
  const nf = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU');
  const sub = (id) => (data.subs.find((x) => x.id === id) || {})[LANG] || id;
  const title = (it) => it[`title_${LANG}`];
  const rows = [
    [T.cBrand, (it) => it.brand],
    [T.cSub, (it) => sub(it.sub)],
    [T.cPrice, (it) => fmtUsd(it.price_usd_ref, LANG)],
    [T.cRub, (it) => fmtRubApprox(quote(it.price_usd_ref, data.fx.usd_rub, it.markup_pct).goodsK, LANG)],
    [T.cVol, (it) => (it.liquid_ml ? `${it.liquid_ml} ${T.ml}` : T.solid)],
    [T.cWeight, (it) => `${nf.format(it.weight_kg)} ${T.kg}`],
    [T.cDims, (it) => `${it.dims_cm.join('×')} ${T.cm}`],
    [T.cGolden, (it) => (it.golden_zone && !it.not_in_trunk ? T.yes : T.no)],
  ];
  const table = h('table', { class: 'compare-table' },
    h('caption', { class: 'sr-only', text: document.title }),
    h('thead', null, h('tr', null, h('th', { scope: 'col', text: T.cItem }), items.map((it) => h('th', { scope: 'col' },
      h('img', { src: `${ctx.base}assets/img/p/${it.slug}.svg`, alt: '', width: 96, height: 96, loading: 'lazy' }),
      h('a', { href: `item-${it.slug}.html`, text: title(it) }))))),
    h('tbody', null,
      rows.map(([label, fn]) => h('tr', null, h('th', { scope: 'row', text: label }), items.map((it) => h('td', { text: fn(it) })))),
      h('tr', null, h('th', { scope: 'row' }, h('span', { class: 'sr-only', text: T.cOrder })), items.map((it) => h('td', null,
        h('a', { class: 'btn btn-cta btn-sm', href: '#lead', 'data-order': it.slug, 'data-title': `${it.brand} ${title(it)}`, 'data-usd': it.price_usd_ref, 'data-cat': it.cat, text: T.cOrder }), ' ',
        h('button', { type: 'button', class: 'btn btn-ghost btn-sm', 'data-cmp-remove': it.slug, text: T.cRemove })))),
    ));
  out.replaceChildren(table);
  for (const b of out.querySelectorAll('[data-cmp-remove]')) b.addEventListener('click', () => { cmp.set(cmp.list().filter((s) => s !== b.dataset.cmpRemove)); syncCmpButtons(); renderCompare(); });
}
function initCompare() {
  if (!document.querySelector('[data-compare-out]')) return;
  document.querySelector('[data-compare-clear]').addEventListener('click', () => { cmp.set([]); syncCmpButtons(); renderCompare(); });
  renderCompare();
}

// ---------- калькулятор (локальный расчёт по data/beauty.json + подтверждение POST {HUB}/quote) ----------
async function initCalc() {
  const form = document.querySelector('[data-calc-form]');
  const out = document.querySelector('[data-calc-out]');
  if (!form || !out) return;
  const err = form.querySelector('#c-err');
  const usdEl = form.elements.namedItem('usd'); const subEl = form.elements.namedItem('sub');
  const F = (n) => form.elements.namedItem(n);
  const head = out.querySelector('h2');
  const routeOut = document.querySelector('[data-route-out]'); const storeHint = form.querySelector('[data-store-hint]');
  let seq = 0; let srvTimer = null; let lastKey = '';
  let cfg = null;
  try { cfg = await fetch(ctx.base + 'data/route-config.json', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)); } catch { cfg = null; }
  const setOpt = (sel, v) => { if (sel && v && [...sel.options].some((o) => o.value === v)) sel.value = v; };
  const cleanLink = () => { const q = linkCalcQuery(F('url').value, null); return q ? q.url : ''; };
  // ссылка на магазин США → раздел, тип товара и типичный вес
  function applyStore() {
    const raw = F('url').value.trim();
    if (!raw) { storeHint.textContent = ''; return; }
    const st = cfg ? detectStore(raw, cfg) : null;
    if (st) {
      setOpt(subEl, st.cat); setOpt(F('rtype'), st.routeCat);
      F('kg').value = String(st.weightKg); F('unit').value = 'kg';
      storeHint.textContent = st.cat ? fill(T.stFound, { name: st.name, sub: subEl.selectedOptions[0].textContent, kg: String(st.weightKg).replace('.', LANG === 'en' ? '.' : ',') })
        : fill(T.stFoundOther, { name: st.name });
    } else {
      const q = linkCalcQuery(raw, null);
      storeHint.textContent = q ? fill(T.stUnknown, { host: new URL(q.url).hostname }) : '';
    }
  }
  const qp = new URLSearchParams(location.search);
  if (qp.get('url')) F('url').value = qp.get('url').slice(0, 500);
  if (qp.get('usd') && Number(qp.get('usd')) > 0) usdEl.value = qp.get('usd');
  if (cfg) setOpt(F('rtype'), routeCatFor(subEl.value, cfg));
  if (qp.get('url')) applyStore();
  if (qp.get('cat')) setOpt(subEl, qp.get('cat'));
  if (qp.get('kg') && Number(qp.get('kg')) > 0) F('kg').value = qp.get('kg');
  F('url').addEventListener('change', () => { applyStore(); lastKey = ''; run(); });
  F('url').addEventListener('paste', () => setTimeout(() => { applyStore(); lastKey = ''; run(); }, 0));
  subEl.addEventListener('change', () => { if (cfg) setOpt(F('rtype'), routeCatFor(subEl.value, cfg)); });
  function renderRoute(usd, fx) {
    if (!routeOut) return null;
    routeOut.replaceChildren();
    if (!cfg) { routeOut.append(h('p', { class: 'muted', text: T.rCfgNone })); return null; }
    const r = chooseRoute({ priceUsd: usd, weightKg: F('kg').value, unit: F('unit').value, cat: F('rtype').value, usdRub: Number(fx) || 0 }, cfg);
    if (r.reason === 'bad_input') { routeOut.append(h('p', { class: 'muted', text: T.rBad })); return null; }
    const why = r.reason === 'manual' ? T.rWhy.manual : r.reason === 'faster' ? T.rWhy.faster : T.rWhy[r.reason + '_' + r.route];
    const nf = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: 0 });
    const val = (x, name) => (x.allowed ? '≈\u00a0' + nf.format(x.rub) + '\u00a0₽' + (r.route === name ? ' · ' + T.rChosen : '') : T.rAsk);
    const row = (k, v, on) => h('div', on ? { class: 'split-total' } : null, h('dt', { text: k }), h('dd', { text: v }));
    routeOut.append(h('p', { class: 'lead', 'data-route': r.route }, h('strong', { text: T.rPick[r.route] })), h('p', { text: why }),
      h('dl', { class: 'price-split' }, row(T.rCourier, val(r.courier, 'courier'), r.route === 'courier'), row(T.rParcel, val(r.parcel, 'parcel'), r.route === 'parcel')),
      h('p', { class: 'muted', text: fill(T.rWeight, { w: String(r.w).replace('.', LANG === 'en' ? '.' : ',') }) + ' ' + T.rNote }));
    return r;
  }
  async function run() {
    const usd = Number(String(usdEl.value).replace(',', '.'));
    const ok = Number.isFinite(usd) && usd >= 1 && usd <= 5000;
    err.hidden = ok; err.textContent = ok ? '' : (LANG === 'en' ? 'Enter a price from $1 to $5,000.' : 'Укажите цену от 1 до 5000 $.');
    usdEl.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (!ok) { lastKey = ''; return; }
    const key = [usd, subEl.value, F('kg').value, F('unit').value, F('rtype').value, F('url').value].join('|');
    if (key === lastKey) return; // без перерисовки: клик по кнопке результата не теряется при blur/change
    lastKey = key;
    let data; try { data = await ctx.loadData(); } catch { lastKey = ''; return; }
    const opt = subEl.selectedOptions[0]; const markup = Number(opt.dataset.markup) || 90;
    const q = quote(usd, data.fx.usd_rub, markup);
    const row = (k, v, cls) => h('div', cls ? { class: cls } : null, h('dt', { text: k }), h('dd', { text: v }));
    const srv = h('p', { class: 'muted', 'data-calc-srv': '' });
    const route = renderRoute(usd, data.fx.usd_rub); const link = cleanLink();
    const what = fill(T.calcWhat, { usd: fmtUsd(usd, LANG), sub: opt.textContent, g: fmtRubApprox(q.goodsK, LANG) })
      + (route && route.route !== 'manager' ? fill(T.leadRoute, { r: (route.route === 'courier' ? T.rCourier : T.rParcel).toLowerCase() }) : '')
      + (link ? fill(T.leadUrl, { u: link }) : '');
    const orderBtn = h('a', { class: 'btn btn-cta', href: '#lead', text: T.order });
    orderBtn.addEventListener('click', (e) => {
      const w = document.getElementById('l-what'); const cat = document.querySelector('[data-lead-form] [name="category"]');
      if (!w) return;
      e.preventDefault(); w.value = what; if (cat) cat.value = 'cosmetics';
      document.getElementById('lead').scrollIntoView({ behavior: 'smooth', block: 'start' }); w.focus({ preventScroll: true });
    });
    out.replaceChildren(head,
      h('dl', { class: 'price-split' },
        row(T.goods, fmtRub(q.usdInRubK, LANG)), row(fill(T.work, { m: markup }), fmtRub(q.workK, LANG)),
        row(T.total, fmtRub(q.goodsK, LANG), 'split-total'), row(T.prepay, fmtRub(q.prepayK, LANG)), row(T.rest, fmtRub(q.restK, LANG))),
      h('p', { class: 'muted', text: fill(T.fxAt, { fx: String(data.fx.usd_rub).replace('.', LANG === 'en' ? '.' : ',') }) }),
      srv, h('p', null, orderBtn));
    const my = ++seq;
    clearTimeout(srvTimer);
    srvTimer = setTimeout(async () => {
      try {
        const r = await getJson(HUB_API + '/quote', { method: 'POST', body: { price_usd: usd, category: 'cosmetics' } });
        if (my !== seq || !r || !Number(r.goods_price_rub)) return;
        const k = (x) => Math.round(Number(x) * 100);
        srv.textContent = fill(T.srv, { g: fmtRub(k(r.goods_price_rub), LANG), p: fmtRub(k(r.prepay_rub), LANG) });
      } catch { /* остаётся локальный расчёт */ }
    }, 600);
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  form.addEventListener('input', run);
  form.addEventListener('change', run);
  run();
}

// ---------- статус заказа (GET {HUB}/track/{code}, резерв для RU-… — {PUBLIC}/track/{code}) ----------
export function normTrackCode(s) {
  const x = String(s || '').trim().toUpperCase().replace(/\s+/g, '').replace(/^(RU|L)(?!-)/, '$1-');
  return /^(RU|L)-[A-Z0-9]{6}$/.test(x) ? x : null;
}
async function fetchTrack(code) {
  try { return await getJson(HUB_API + '/track/' + encodeURIComponent(code)); } catch (e) {
    if (e.kind === 'notfound' || e.kind === 'rate' || !code.startsWith('RU-')) throw e;
    return getJson(PUBLIC_API + '/track/' + encodeURIComponent(code));
  }
}
const fmtAt = (iso) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(LANG === 'en' ? 'en-US' : 'ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }); };

function initTrack() {
  const form = document.querySelector('[data-track-form]');
  const out = document.querySelector('[data-track-out]');
  if (!form || !out) return;
  const input = form.elements.namedItem('code'); const err = form.querySelector('#t-err'); const recent = form.querySelector('[data-track-recent]');
  const codes = () => { const v = ctx.store.get('codes', []); return Array.isArray(v) ? v.filter((c) => normTrackCode(c) === c).slice(0, 10) : []; };
  function drawRecent() {
    const l = codes(); recent.replaceChildren();
    if (!l.length) return;
    recent.append(T.trRecent, ' ');
    l.forEach((c, i) => { if (i) recent.append(', '); const a = h('a', { href: `?code=${c}`, text: c }); a.addEventListener('click', (e) => { e.preventDefault(); show(c); }); recent.append(a); });
  }
  let busy = false;
  async function show(raw) {
    const code = normTrackCode(raw);
    err.hidden = !!code; err.textContent = code ? '' : T.trBad; input.setAttribute('aria-invalid', code ? 'false' : 'true');
    if (!code) { input.focus(); return; }
    input.value = code;
    if (busy) return; busy = true;
    history.replaceState(null, '', location.pathname + '?code=' + code);
    out.replaceChildren(h('p', { text: T.trLoading }));
    try {
      const d = await fetchTrack(code);
      if (!d || typeof d.status !== 'string') throw Object.assign(new Error('shape'), { kind: 'server' });
      const name = (LANG === 'en' ? d.status_en : d.status_ru) || NAMES[d.status] || d.status;
      const tl = h('ol', { class: 'timeline' });
      for (const ev of [...(Array.isArray(d.timeline) ? d.timeline : [])].reverse()) {
        tl.append(h('li', null, ev.at ? h('time', { datetime: String(ev.at), text: fmtAt(ev.at) }) : null, ' ',
          h('strong', { text: (LANG === 'en' ? ev.text_en : ev.text_ru) || NAMES[ev.code] || String(ev.code || '') })));
      }
      const l = codes(); if (!l.includes(code)) ctx.store.set('codes', [code, ...l].slice(0, 10));
      out.replaceChildren(h('h2', { tabindex: '-1', text: fill(T.trCode, { c: d.code || code }) }),
        h('p', { class: 'lead' }, T.trStatus, ' ', h('strong', { text: name })),
        tl.childElementCount ? h('h3', { text: T.trHistory }) : null, tl.childElementCount ? tl : null);
      out.querySelector('h2').focus();
      drawRecent();
    } catch (e) {
      const msg = e.kind === 'notfound' ? T.trNotFound : e.kind === 'rate' ? T.trRate : T.trOffline;
      out.replaceChildren(h('p', { class: 'form-msg', text: msg }), h('div', { 'data-channels': 'track_' + code }));
      initChannels(out);
    } finally { busy = false; }
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); show(input.value); });
  drawRecent();
  const q = new URLSearchParams(location.search).get('code');
  if (q) show(q);
}

// ---------- ближайший рейс (GET {PUBLIC}/flights/next) ----------
async function initFlight() {
  const box = document.querySelector('[data-flight]');
  if (!box) return;
  try {
    const f = await getJson(PUBLIC_API + '/flights/next');
    if (!f || f.available === false || !/^\d{4}-\d{2}-\d{2}$/.test(String(f.depart_date))) return;
    const d = new Date(f.depart_date + 'T12:00:00Z').toLocaleDateString(LANG === 'en' ? 'en-US' : 'ru-RU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    box.replaceChildren(h('p', { class: 'lead' }, h('strong', { text: fill(T.flDate, { d }) })), h('p', { text: T.flRoute }), h('p', { class: 'muted', text: T.flLive }));
  } catch { /* остаётся статичный текст про частоту рейсов */ }
}

// ---------- поиск по FAQ ----------
function initFaqSearch() {
  const input = document.querySelector('[data-faq-search]');
  if (!input) return;
  const items = [...document.querySelectorAll('.faq-item')];
  const count = document.querySelector('[data-faq-count]'); const none = document.querySelector('[data-faq-none]');
  const norm = (s) => s.toLowerCase().replace(/ё/g, 'е');
  let timer = null;
  input.addEventListener('input', () => {
    const q = norm(input.value.trim());
    let n = 0;
    for (const d of items) {
      const ok = !q || norm(d.textContent).includes(q);
      d.hidden = !ok; if (ok) n++;
      if (q && ok) d.open = true;
    }
    for (const sec of document.querySelectorAll('section')) {
      const own = sec.querySelectorAll('.faq-item');
      if (own.length) sec.hidden = [...own].every((d) => d.hidden);
    }
    none.hidden = !q || n > 0;
    clearTimeout(timer); timer = setTimeout(() => { count.textContent = q ? fill(T.faqCount, { n }) : ''; }, 300);
  });
}

// ---------- «Вставьте ссылку — получите расчёт» (главная) → calc.html?url=&cat=&kg= ----------
function initLinkCalc() {
  const f = document.querySelector('[data-link-calc]');
  if (!f) return;
  const hint = f.querySelector('[data-link-hint]'); const inp = f.elements.namedItem('url');
  let cfg = null;
  fetch(ctx.base + 'data/route-config.json', { credentials: 'same-origin' }).then((r) => (r.ok ? r.json() : null)).then((x) => { cfg = x; }).catch(() => {});
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = linkCalcQuery(inp.value, cfg);
    if (!q) { hint.textContent = T.lcBad; inp.setAttribute('aria-invalid', 'true'); inp.focus(); return; }
    inp.setAttribute('aria-invalid', 'false');
    const st = cfg && detectStore(q.url, cfg);
    if (st) hint.textContent = fill(T.lcFound, { name: st.name });
    location.href = 'calc.html?' + new URLSearchParams(q);
  });
}

export function initTools(opts) {
  ctx = { ...ctx, ...opts };
  initLinkCalc(); initCompare(); initCalc(); initTrack(); initFlight(); initFaqSearch();
  syncCmpButtons();
}
