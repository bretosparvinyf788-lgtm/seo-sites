# SuperBuyVIP.pro — complete deployable source

This package contains the production source for **superbuyvip.pro**. It includes the responsive site, seven-language interface content, ten local product images, five long-form buyer guides, topic-specific FAQs, SEO metadata, sitemap, robots rules, favicon, tests and Cloudflare Worker deployment configuration.

## Requirements

- Node.js 22.13 or newer
- npm
- A Cloudflare account when publishing

## Local preview

```bash
npm ci
npm run dev
```

Open the local address printed by the development server.

## Production build

```bash
npm ci
npm run build
npm test
```

The deployable Worker is written to `dist/server/index.js`; static assets are written to `dist/client`.

## Production: existing Git-connected Cloudflare Pages project

The formal domain uses the `superbuyvip-pro` Pages project in the existing Cloudflare account. Keep that project and its custom-domain binding.

- Repository: `bretosparvinyf788-lgtm/seo-sites`, branch `main`
- Root directory: `superbuyvip.pro`
- Build command: `npm ci && npm run build && npm run pages:package`
- Output directory: `pages-dist`

`pages:package` copies the standalone homepage, guide and product assets, SEO files, public verification file **and `public/404.html`**. The error document is required: without it, Pages treats the static site as an SPA and returns the homepage with status 200 for missing URLs. A successful homepage build alone does not prove that the error page was published.

Validate packaging with `npm run test:pages`. Native Cloudflare Git integration publishes the production build; the separate Worker configuration is for optional Worker development and is not the formal Pages publish path. Production Pages does not require adding Cloudflare API credentials to the repository.

## Google Search Console

- Verify the domain property with the DNS TXT record supplied by Google Search Console.
- Submit `https://superbuyvip.pro/sitemap.xml` after the domain is live.
- `robots.txt`, the canonical URL, English default language, favicon and index/follow metadata are already included.
- If Google supplies an HTML verification file instead of DNS verification, place that exact file in `public/` before rebuilding.

## Content maintenance

- General interface translations: `app/content.json`
- English buyer guides: `app/articles.json`
- Other-language guides: `app/articles-*.json`
- Article FAQs in seven languages: `app/article-faqs.json`
- Product records and links: `app/page.tsx`
- Local product images: `public/products/`

Every future English guide should remain between 1,500 and 1,800 words and include 10–15 topic-specific FAQs. The homepage shows the three newest guides and the full library page preserves the complete list.

## Useful commands

```bash
npm run products:refresh  # refresh the ten product images from the recorded source URLs
npm run deploy:dry        # validate Cloudflare packaging without publishing
npm run validate:artifact # verify the generated Worker artifact
```
