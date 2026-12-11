// Сайт самодостаточен: виджет «Руслан — ИИ-менеджер» на всех страницах, каналы связи в заявке,
// адрес бэкенда в одном месте (assets/js/config.js), старых доменов нет, новые инструменты на месте.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateContacts, legacyContact, normPhone, normTelegram, normMax } from '../assets/js/contacts.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const walk = (d) => readdirSync(join(ROOT, d || '.')).flatMap((n) => {
  const p = d ? d + '/' + n : n;
  if (['.git', 'node_modules', 'docs'].includes(n)) return [];
  return statSync(join(ROOT, p)).isDirectory() ? walk(p) : [p];
});
const files = walk('');
const html = files.filter((f) => f.endsWith('.html'));

test('contacts: at least one of Telegram / WhatsApp / MAX / phone; email optional; Russia and USA numbers', () => {
  assert.equal(validateContacts({}).errors.group, 'required');
  assert.equal(validateContacts({ email: 'a@b.ru' }).errors.group, 'required', 'email alone is not enough');
  for (const v of [{ telegram: '@beauty_fan' }, { whatsapp: '+7 900 123-45-67' }, { max: 'anna_k' }, { phone: '89001234567' }]) assert.ok(validateContacts(v).ok, JSON.stringify(v));
  assert.equal(validateContacts({ phone: '123' }).errors.phone, 'format');
  assert.equal(validateContacts({ phone: '+79001234567', email: 'bad' }).errors.email, 'format');
  assert.equal(normPhone('+1 (212) 555-0100'), '+12125550100');
  assert.equal(normPhone('+44 20 7946 0000'), null);
  assert.equal(normTelegram('https://t.me/beauty_fan'), '@beauty_fan');
  assert.equal(normMax('anna_k'), '@anna_k');
  assert.deepEqual(legacyContact({ whatsapp: '+79001234567' }), { contact_method: 'phone', contact: '+79001234567' });
});

test('chat widget mount + styles on every page (incl. 404), channel site_beauty', () => {
  assert.ok(html.length > 80);
  for (const f of html) {
    const h = read(f);
    assert.equal((h.match(/data-ruslan /g) || []).length, 1, f);
    assert.ok(h.includes('data-channel="site_beauty"'), f);
    assert.match(h, /<link rel="stylesheet" href="[^"]*assets\/css\/chat\.css">/, f);
    assert.match(h, /<script type="module" src="[^"]*assets\/js\/app\.js">/, f);
  }
  assert.match(read('assets/js/config.js'), /export const CHAT_CHANNEL = 'site_beauty';/);
  assert.match(read('assets/js/config.js'), /export const POLL_MS = (4\d{3}|5000);/);
  const app = read('assets/js/app.js');
  assert.ok(app.includes('initChat();') && app.includes('initChannels();') && app.includes('initShare();'));
  const chat = read('assets/js/chat.js');
  for (const p of ["'/start'", "'/message'", "'/history'", "'/contacts'", 'visitor_token', "'lead_form'", "'handoff'", 'aria-live', 'Escape']) assert.ok(chat.includes(p), p);
});

test('shared widget files are verbatim copies of RUUSA-SHOP-V0 (when the sibling repo is present)', (t) => {
  const sib = join(ROOT, '..', 'RUUSA-SHOP-V0');
  if (!existsSync(join(sib, 'assets/js/chat.js'))) { t.skip('RUUSA-SHOP-V0 not checked out next to this repo'); return; }
  for (const f of ['assets/js/chat.js', 'assets/js/contacts.js', 'assets/js/extras.js', 'assets/css/chat.css']) {
    assert.equal(read(f), readFileSync(join(sib, f), 'utf8'), f);
  }
});

test('API base lives only in assets/js/config.js; no old hosts anywhere', () => {
  for (const f of files.filter((x) => /\.(html|js|mjs|css|json|md|sh|py|txt|xml|webmanifest)$/.test(x))) {
    const s = read(f);
    assert.ok(!/ruusa-hub\.pplx\.app|ruusashop\.pplx\.app/.test(s), 'old host in ' + f);
    if (/^assets\/js\/|^scripts\//.test(f) && f !== 'assets/js/config.js') assert.ok(!s.includes('pplx.app'), 'hard-coded host in ' + f);
  }
  const cfg = read('assets/js/config.js');
  assert.equal((cfg.match(/https:\/\/[a-z0-9.-]+\.pplx\.app/g) || []).length, 1);
  assert.match(cfg, /export const LEADS_API = HUB_API \+ '\/leads';/);
});

test('tools: calculator, order status + next flight, compare, FAQ search, share; channels block', () => {
  for (const base of ['', 'en/']) {
    assert.ok(read(base + 'calc.html').includes('data-calc-form'), base + 'calc');
    const tr = read(base + 'track.html');
    assert.ok(tr.includes('data-track-form') && tr.includes('data-flight'), base + 'track');
    assert.ok(read(base + 'compare.html').includes('data-compare-out'), base + 'compare');
    assert.ok(read(base + 'faq.html').includes('data-faq-search'), base + 'faq search');
    assert.ok(read(base + 'item-la-mer-creme-30.html').includes('data-share'), base + 'share');
    assert.ok(read(base + 'index.html').includes('data-channels="bv_home"'), base + 'channels');
  }
  const tools = read('assets/js/tools.js');
  for (const p of ["'/quote'", "'/track/'", "'/flights/next'", "'compare'"]) assert.ok(tools.includes(p), p);
  const chat = read('assets/js/chat.js');
  assert.ok(chat.includes('if (LINKS.vk)') && chat.includes('if (LINKS.ok)') && chat.includes('S.soon'));
});
