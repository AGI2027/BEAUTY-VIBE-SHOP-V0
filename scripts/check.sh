#!/usr/bin/env bash
# Lint & test: ярлык «Демо-версия», открыт для индексации (без noindex), SEO-теги, отсутствие внутренних данных,
# актуальность сгенерированных файлов (build-diff) и node-тесты.
set -euo pipefail
cd "$(dirname "$0")/.."
fail=0
for f in README.md SECURITY.md NOTICE .gitignore .github/CODEOWNERS index.html 404.html en/index.html sitemap.xml robots.txt \
         package.json scripts/build.mjs scripts/content.mjs data/catalog.json data/beauty.json \
         assets/css/site.css assets/js/app.js assets/js/pricing.js; do
  [ -e "$f" ] || { echo "MISSING: $f"; fail=1; }
done
# Хост API заявок — единственная константа LEADS_URL в assets/js/app.js
API_URL=$(grep -oE "^const LEADS_URL = '[^']+'" assets/js/app.js | cut -d"'" -f2)
API_ORIGIN=$(echo "$API_URL" | grep -oE '^https://[^/]+' || true)
echo "$API_URL" | grep -Eq '^https://[a-z0-9.-]+/port/8000/api/app/leads$' || { echo "LEADS_URL: '$API_URL'"; fail=1; }
[ "$(grep -rl '/api/app/leads' assets/js scripts/build.mjs scripts/content.mjs | wc -l)" = 1 ] || { echo "API URL must be defined once (assets/js/app.js)"; fail=1; }
while IFS= read -r f; do
  [ "$(grep -c 'data-demo-label' "$f")" = 1 ] || { echo "DEMO LABEL MUST APPEAR ONCE: $f"; fail=1; }
  if grep -q 'noindex' "$f"; then echo "noindex PRESENT: $f"; fail=1; fi
  grep -q '<meta name="robots" content="index, follow">' "$f" || { echo "ROBOTS META: $f"; fail=1; }
  grep -q '<meta name="description" content="[^"]\{20,\}"' "$f" || { echo "NO META DESCRIPTION: $f"; fail=1; }
  if grep -q 'name="consent"' "$f"; then echo "CONSENT CHECKBOX PRESENT: $f"; fail=1; fi
  if grep -q 'name="contact"' "$f"; then grep -q '<p class="consent-note"><span aria-hidden="true">✅</span>.*legal.html#pd' "$f" || { echo "NO CONSENT NOTE: $f"; fail=1; }; fi
  grep -q "connect-src[^;]*$API_ORIGIN;" "$f" || { echo "CSP connect-src lacks $API_ORIGIN: $f"; fail=1; }
  grep -q 'legal.html' "$f" || { echo "NO LINK TO legal.html: $f"; fail=1; }
  if grep -q '<title>[^<]*\(ДЕМО\|DEMO\)' "$f"; then echo "DEMO IN TITLE: $f"; fail=1; fi
done < <(git ls-files '*.html')
[ -f assets/img/og-cover.png ] || { echo "MISSING: assets/img/og-cover.png"; fail=1; }
grep -q '^Sitemap: https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/sitemap.xml' robots.txt || { echo "robots.txt: no Sitemap"; fail=1; }
grep -q '^Allow: /$' robots.txt || { echo "robots.txt: no Allow: /"; fail=1; }
if grep -q '^Disallow' robots.txt; then echo "robots.txt: Disallow present"; fail=1; fi
[ "$(grep -c '<url>' sitemap.xml)" = "$(grep -c '<lastmod>' sitemap.xml)" ] || { echo "sitemap: lastmod missing"; fail=1; }
for f in index.html en/index.html; do grep -q '"@type":"Organization"' "$f" && grep -q '"@type":"WebSite"' "$f" || { echo "NO JSON-LD: $f"; fail=1; }; done
# public: не допускаются закупочные цены/внутренние поля
if git ls-files | grep -v '^scripts/' | xargs grep -l -E 'cost_rub|purchase_price|price_usd_cost' 2>/dev/null; then
  echo "INTERNAL PRICING FIELDS IN PUBLIC REPO"; fail=1
fi
if git ls-files | grep -E '(^|/)\.env($|\.)|\.pem$|\.key$|\.sqlite3?$'; then echo "FORBIDDEN FILES"; fail=1; fi
# без service worker и внешних CDN/шрифтов
if git ls-files '*.html' '*.js' '*.css' | xargs grep -l -E 'serviceWorker|fonts\.googleapis|cdn\.jsdelivr|unpkg\.com' 2>/dev/null; then
  echo "SERVICE WORKER / CDN REFERENCE"; fail=1
fi

# build-diff: пересборка не должна менять закоммиченные файлы
command -v node >/dev/null || { echo "node is required"; exit 1; }
snapshot() { { ls -1 ./*.html en/*.html sitemap.xml data/beauty.json assets/img/p/*.svg 2>/dev/null; cat ./*.html en/*.html sitemap.xml data/beauty.json assets/img/p/*.svg 2>/dev/null; } | sha256sum; }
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
