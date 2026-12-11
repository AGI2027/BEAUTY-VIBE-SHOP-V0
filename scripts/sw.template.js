// Beauty Vibe service worker (генерируется scripts/build.mjs из scripts/sw.template.js — не редактировать sw.js вручную).
// Свой домен — network-first (свежие страницы и цены), офлайн — из кеша; API заявок, Telegram и другие домены не перехватываются.
const CACHE = 'bv-__VERSION__';
const SHELL = ['./', 'index.html', 'shop.html', 'favorites.html', 'track.html', 'calc.html', 'compare.html', 'assets/css/site.css', 'assets/css/chat.css',
  'assets/js/app.js', 'assets/js/pricing.js', 'assets/js/config.js', 'assets/js/contacts.js', 'assets/js/chat.js', 'assets/js/extras.js', 'assets/js/tools.js', 'data/beauty.json'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('bv-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const c = await caches.open(CACHE);
  try {
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') c.put(req, res.clone());
    return res;
  } catch (err) {
    const hit = await c.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    if (req.mode === 'navigate') return (await c.match('index.html')) || Response.error();
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(networkFirst(req));
});
