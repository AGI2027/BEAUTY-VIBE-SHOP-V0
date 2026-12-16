// Расчёт цены — зеркало ruusa_core/pricing.py: целые копейки, half-up, три шага.
// goods = round(round(usd × fx, 2) × (1 + markup), 2); prepay = round(goods × 0.5, 2).
// Внутренние поля закупки здесь не используются: usd_in_rub — «цена в США в рублях по курсу ЦБ».

export const PREPAY_PCT = 50;
export const FX_MIN = 30;
export const FX_MAX = 300;

/** Строка/число курса → целое fx×10^4 или null (курс вне 30–300 отклоняется). */
export function parseFx(value) {
  const m = /^(\d{1,3})(?:\.(\d{1,4}))?$/.exec(String(value).trim());
  if (!m) return null;
  const fx4 = Number(m[1]) * 10000 + Number((m[2] || '').padEnd(4, '0'));
  if (fx4 < FX_MIN * 10000 || fx4 > FX_MAX * 10000) return null;
  return fx4;
}

/** Деление неотрицательных целых с округлением half-up. */
export function divHalfUp(a, b) {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b) || a < 0 || b <= 0) throw new RangeError('divHalfUp');
  return Math.floor((2 * a + b) / (2 * b));
}

/** Сплит цены в копейках. usd — цена в магазине США, fx — курс ЦБ, markupPct — наценка, %. */
export function quote(usd, fx, markupPct) {
  const fx4 = parseFx(fx);
  if (fx4 === null) throw new RangeError('fx');
  const usdCents = Math.round(Number(usd) * 100);
  const m = Number(markupPct);
  if (!Number.isInteger(m) || m < 0 || m > 100) throw new RangeError('markup');
  const usdInRubK = divHalfUp(usdCents * fx4, 10000);
  const goodsK = divHalfUp(usdInRubK * (100 + m), 100);
  const prepayK = divHalfUp(goodsK * PREPAY_PCT, 100);
  return { usdInRubK, workK: goodsK - usdInRubK, goodsK, prepayK, restK: goodsK - prepayK };
}

const loc = (lang) => (lang === 'en' ? 'en-US' : 'ru-RU');

/** Точная сумма: «28 978,64 ₽» / "28,978.64 ₽". */
export function fmtRub(k, lang) {
  return new Intl.NumberFormat(loc(lang), { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(k / 100) + '\u00a0₽';
}

/** Ориентир на карточке: округление до 100 ₽ со знаком «≈». */
export function fmtRubApprox(k, lang) {
  const rub = divHalfUp(k, 10000) * 100;
  return '≈\u00a0' + new Intl.NumberFormat(loc(lang), { maximumFractionDigits: 0 }).format(rub) + '\u00a0₽';
}

export function fmtUsd(usd, lang) {
  return '$' + new Intl.NumberFormat(loc(lang), { maximumFractionDigits: 2 }).format(usd);
}

export function fmtFx(fx4, lang) {
  return new Intl.NumberFormat(loc(lang), { minimumFractionDigits: 4, maximumFractionDigits: 4 }).format(fx4 / 10000);
}

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** «2026-12-10» → «10.12.2026» / "Dec 10, 2026" без зависимостей от часового пояса. */
export function fmtDate(iso, lang) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso));
  if (!m) return '';
  return lang === 'en' ? `${MON[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}` : `${m[3]}.${m[2]}.${m[1]}`;
}
