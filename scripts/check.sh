#!/usr/bin/env bash
# Lint & test: без ДЕМО-ярлыков на клиентских экранах (D50), noindex (DEMO), CTA, SEO-теги, отсутствие внутренних данных,
# актуальность сгенерированных файлов (build-diff) и node-тесты.
set -euo pipefail
cd "$(dirname "$0")/.."
fail=0
for f in README.md SECURITY.md NOTICE .gitignore .github/CODEOWNERS index.html 404.html en/index.html sitemap.xml robots.txt \
         package.json scripts/build.mjs scripts/content.mjs data/catalog.json data/beauty.json data/legal-clauses.json \
         assets/css/site.css assets/css/chat.css assets/js/app.js assets/js/pricing.js \
         assets/js/config.js assets/js/chat.js assets/js/contacts.js assets/js/extras.js assets/js/tools.js; do
  [ -e "$f" ] || { echo "MISSING: $f"; fail=1; }
done
# Хост бэкенда — единственная константа SERVICE_ORIGIN в assets/js/config.js
API_ORIGIN=$(grep -oE "^export const SERVICE_ORIGIN = 'https://[a-z0-9.-]+'" assets/js/config.js | cut -d"'" -f2 || true)
[ -n "$API_ORIGIN" ] || { echo "SERVICE_ORIGIN not found in assets/js/config.js"; fail=1; }
[ "$(grep -rlE 'https://[a-z0-9.-]+\.pplx\.app' assets/js scripts | wc -l)" = 1 ] || { echo "API HOST MUST BE ONLY IN assets/js/config.js"; fail=1; }
if git ls-files | grep -v '^docs/' | xargs grep -lE 'ruusa-hub\.pplx\.app|ruusashop\.pplx\.app' 2>/dev/null; then echo "OLD API HOSTS"; fail=1; fi
while IFS= read -r f; do
  if grep -q 'data-demo-label\|class="demo-label' "$f"; then echo "DEMO LABEL PRESENT: $f"; fail=1; fi
  if sed -e '1,/<\/head>/d' "$f" | sed -e 's/<[^>]*>/ /g' | grep -Eq 'ДЕМО|DEMO|[Дд]емо|[Dd]emo version'; then echo "DEMO TEXT ON CLIENT SCREEN: $f"; fail=1; fi
  grep -q '<meta name="robots" content="noindex, nofollow">' "$f" || { echo "NO noindex: $f"; fail=1; }
  grep -q '>\(Оставить заявку\|Send a request\)<' "$f" || { echo "NO «Оставить заявку» CTA: $f"; fail=1; }
  grep -q 'href="https://t.me/beautyvibeshopbot?start=site_beauty_lead" data-mgr>\(Написать менеджеру\|Message a manager\)<' "$f" || { echo "NO «Написать менеджеру» CTA: $f"; fail=1; }
  grep -q 'data-sticky-cta' "$f" || { echo "NO STICKY CTA: $f"; fail=1; }
  if grep -q 'ru-usa\.pplx\.app\|ruusa_bot' "$f"; then echo "OLD HOST OR BOT: $f"; fail=1; fi
  grep -q '<meta name="description" content="[^"]\{20,\}"' "$f" || { echo "NO META DESCRIPTION: $f"; fail=1; }
  # сноски на витрине — знак * и строка «* см. п. N.M»; разметка сносок не используется (номера — data/legal-clauses.json, тесты)
  if grep -qE 'class="fnref"|data-footnotes' "$f"; then echo "FOOTNOTE MARKUP: $f"; fail=1; fi
  if grep -q 'name="consent"' "$f"; then echo "CONSENT CHECKBOX PRESENT: $f"; fail=1; fi
  if grep -q 'data-lead-form' "$f"; then
    form=$(sed -n '/<form class="lead-form"/,/<\/form>/p' "$f")
    nf=$(printf '%s' "$form" | grep -oE '<(input|select|textarea) [^>]*' | grep -vE 'type="hidden"|name="website"' | wc -l)
    [ "$nf" -le 4 ] || { echo "LEAD FORM HAS $nf VISIBLE FIELDS (>4): $f"; fail=1; }
    for n in what channel contact; do grep -q "name=\"$n\"" <<<"$form" || { echo "LEAD FORM WITHOUT $n: $f"; fail=1; }; done
    grep -q '<span class="req" aria-hidden="true">\*</span>' "$f" || { echo "CONTACT GROUP WITHOUT ASTERISK: $f"; fail=1; }
    grep -Eq '<p class="consent-note">[^<]*(конфиденциальности|privacy)[^<]*<span aria-hidden="true">✅</span></p>' "$f" || { echo "NO PRIVACY NOTE: $f"; fail=1; }
  fi
  [ "$(grep -o 'data-ruslan ' "$f" | wc -l)" = 1 ] || { echo "CHAT WIDGET MOUNT: $f"; fail=1; }
  grep -q "connect-src[^;]*$API_ORIGIN;" "$f" || { echo "CSP connect-src lacks $API_ORIGIN: $f"; fail=1; }
  grep -q 'legal.html' "$f" || { echo "NO LINK TO legal.html: $f"; fail=1; }
  if grep -q '<title>[^<]*\(ДЕМО\|DEMO\)' "$f"; then echo "DEMO IN TITLE: $f"; fail=1; fi
done < <(git ls-files '*.html')
[ -f assets/img/og-cover.png ] || { echo "MISSING: assets/img/og-cover.png"; fail=1; }
grep -q '^Disallow: /$' robots.txt || { echo "robots.txt: no Disallow: / (DEMO)"; fail=1; }
# одна нейтральная строка о режиме — только на legal.html (RU и EN)
grep -q 'data-site-mode>Сайт работает в тестовом режиме, оформление заказов подтверждает менеджер.<' legal.html || { echo "legal.html: no neutral mode line"; fail=1; }
grep -q 'data-site-mode>' en/legal.html || { echo "en/legal.html: no neutral mode line"; fail=1; }
[ "$(git ls-files '*.html' | xargs grep -l 'data-site-mode' | wc -l)" = 2 ] || { echo "mode line must be only on legal.html"; fail=1; }
[ "$(grep -c '<url>' sitemap.xml)" = "$(grep -c '<lastmod>' sitemap.xml)" ] || { echo "sitemap: lastmod missing"; fail=1; }
for f in index.html en/index.html; do grep -q '"@type":"Organization"' "$f" && grep -q '"@type":"WebSite"' "$f" || { echo "NO JSON-LD: $f"; fail=1; }; done
# public: не допускаются закупочные цены/внутренние поля
if git ls-files | grep -v '^scripts/' | xargs grep -l -E 'cost_rub|purchase_price|price_usd_cost' 2>/dev/null; then
  echo "INTERNAL PRICING FIELDS IN PUBLIC REPO"; fail=1
fi
if git ls-files | grep -E '(^|/)\.env($|\.)|\.pem$|\.key$|\.sqlite3?$'; then echo "FORBIDDEN FILES"; fail=1; fi
# без внешних CDN/шрифтов; service worker регистрируется только в assets/js/app.js (sw.js — network-first, свой домен)
if git ls-files '*.html' '*.js' '*.css' | xargs grep -l -E 'fonts\.googleapis|cdn\.jsdelivr|unpkg\.com' 2>/dev/null; then
  echo "CDN REFERENCE"; fail=1
fi
if git ls-files '*.html' | xargs grep -l 'serviceWorker' 2>/dev/null; then echo "SERVICE WORKER IN HTML"; fail=1; fi
[ "$(grep -rl 'serviceWorker.register' assets/js | wc -l)" = 1 ] || { echo "SW REGISTER MUST BE ONLY IN assets/js/app.js"; fail=1; }
for f in sw.js manifest.webmanifest assets/img/icon-192.png assets/img/icon-512.png assets/img/icon-maskable-512.png assets/img/icon-180.png; do
  [ -f "$f" ] || { echo "PWA MISSING: $f"; fail=1; }
done
grep -q 'url.origin !== self.location.origin' sw.js && grep -q 'networkFirst' sw.js || { echo "SW MUST BE NETWORK-FIRST AND SAME-ORIGIN"; fail=1; }
# карточки товаров: JSON-LD Product + BreadcrumbList и deep link prod_<slug>
for f in item-*.html en/item-*.html; do
  grep -q '"@type":"Product"' "$f" && grep -q '"@type":"BreadcrumbList"' "$f" && grep -q 'beautyvibeshopbot?start=prod_' "$f" || { echo "ITEM PAGE SEO/DEEP LINK: $f"; fail=1; }
done

# build-diff: пересборка не должна менять закоммиченные файлы
command -v node >/dev/null || { echo "node is required"; exit 1; }
snapshot() { { ls -1 ./*.html en/*.html sitemap.xml sw.js manifest.webmanifest data/beauty.json assets/img/p/*.svg 2>/dev/null; cat ./*.html en/*.html sitemap.xml sw.js manifest.webmanifest data/beauty.json assets/img/p/*.svg 2>/dev/null; } | sha256sum; }
before="$(snapshot)"
node scripts/build.mjs >/dev/null
after="$(snapshot)"
if [ "$before" != "$after" ]; then echo "BUILD DIFF: generated files are stale — run node scripts/build.mjs and commit"; fail=1; fi
if [ -n "${CI:-}" ] && [ -n "$(git status --porcelain)" ]; then git status --porcelain; echo "BUILD DIFF (git)"; fail=1; fi

# node-тесты: расчёт, allowlist данных, страницы
node --test tests/*.test.mjs >/tmp/bvs-tests.log 2>&1 || { cat /tmp/bvs-tests.log; echo "NODE TESTS FAILED"; fail=1; }
grep -E '^# (tests|pass|fail)' /tmp/bvs-tests.log || true

[ "$fail" = 0 ] && echo "OK: site check passed"
exit $fail
