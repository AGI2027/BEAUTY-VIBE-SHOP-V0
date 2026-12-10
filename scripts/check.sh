#!/usr/bin/env bash
# Lint & test: ярлык «Демо-версия», noindex, SEO-теги, отсутствие внутренних данных,
# актуальность сгенерированных файлов (build-diff) и node-тесты.
set -euo pipefail
cd "$(dirname "$0")/.."
fail=0
for f in README.md SECURITY.md NOTICE .gitignore .github/CODEOWNERS index.html 404.html en/index.html sitemap.xml robots.txt \
         package.json scripts/build.mjs scripts/content.mjs data/catalog.json data/beauty.json \
         assets/css/site.css assets/js/app.js assets/js/pricing.js; do
  [ -e "$f" ] || { echo "MISSING: $f"; fail=1; }
done
while IFS= read -r f; do
  [ "$(grep -c 'data-demo-label' "$f")" = 1 ] || { echo "DEMO LABEL MUST APPEAR ONCE: $f"; fail=1; }
  grep -q 'noindex' "$f" || { echo "NO noindex: $f"; fail=1; }
  grep -q 'legal.html' "$f" || { echo "NO LINK TO legal.html: $f"; fail=1; }
  if grep -q '<title>[^<]*\(ДЕМО\|DEMO\)' "$f"; then echo "DEMO IN TITLE: $f"; fail=1; fi
done < <(git ls-files '*.html')
[ -f assets/img/og-cover.png ] || { echo "MISSING: assets/img/og-cover.png"; fail=1; }
grep -q '^Sitemap: https://agi2027.github.io/BEAUTY-VIBE-SHOP-V0/sitemap.xml' robots.txt || { echo "robots.txt: no Sitemap"; fail=1; }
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
