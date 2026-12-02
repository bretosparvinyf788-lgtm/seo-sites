# Sitemap snapshot

The build generates `public/sitemap.xml` and every known child map from
`src/data/sitemap-snapshot.json`. The Cloudflare adapter checks known public
assets before its live routes, so these maps do not depend on an upstream HTML
request during a crawler visit. Dynamic route handlers remain a fallback.

The snapshot records its capture time, original source, language matrix and
actual source product IDs. It contains no guessed IDs. Every localized URL is
retained; reciprocal hreflang links remain in the page HTML.

Refresh and validate this snapshot after catalogue additions or removals.
Traverse all category pages, preserve the source's verified uncategorized item,
and reject duplicate IDs across pages within a category. A snapshot is a dated
catalogue reference, not a live-stock claim. The 2026-12-02 capture audit and
source-page provenance are included in the accompanying domain audit evidence.

Checks:

```sh
node scripts/check-sitemap-snapshot.mjs
CF_PAGES=1 npm run build
```
