# usfansvip.com

Independent USFans product directory. Built 2026-12-25.

## Run locally

Serve `dist` through a static web server. For the managed environment use `sites-preview start /absolute/path/usfansvip.com`. Run `python build.py` to regenerate all static routes. No Node dependencies are required.

## Confirmed configuration

- Domain: usfansvip.com
- Google Analytics: G-N02E12R0P6
- Referral: T2JMMC for registration and every USFans purchase link
- Supplied example: Weidian 7939180544
- Language: English by default, 24 native language options
- Currency: independent selector, indicative ECB reference conversion snapshot
- Tracking: disabled in development and previews. `python build.py --production` prepares tracking gated to the exact production hostnames.

## Data and provenance

`catalog-coverage.json` reconciles all ten category indexes and the complete master listing: 6,177 source records, 6,171 unique product pages, six duplicate records consolidated. Every source AID remains mapped. Thirteen source records lack a verified purchase ID; their purchase links are disabled. Three source records have no QC photos. QC images remain associated with their original record and item ID.

`gallery-coverage.json` records the separately imported seller carousel and SKU style photos. 102 products have carousels; 101 have styles. The supplied example has seven carousel images, six style images and seven source QC images. Bulk seller retrieval encountered upstream 502 responses and was stopped. It remains incomplete. QR/contact review of the complete image collection has not been performed. Do not describe the complete catalogue as photo-audited.

The 15-step guide reuses real and historical USFans desktop screenshots, with English and Chinese editorial material. Other supported locales use machine translation where coverage is verified. Historical examples are explicitly identified. A verified, separate mobile screenshot set is pending; desktop screenshots are never labelled as mobile captures. No order, parcel or payment was created.

## Preview and release status

The pre-existing Sites project `appgprj_6a7acd4ea76081919e83e9dc2698b7f7` (slug usfansvip) is suspended by the platform. The dedicated new usfansvip.com project uses ID appgprj_6b2ddd0f159c8191afa87d27dd446fb0 and slug usfansvip-com. This is the new domain development preview; the legacy project is retained unchanged. The production domain, GitHub repository, Cloudflare Pages, GSC and Bing are not configured by this deliverable.

Desktop browser checks verified the homepage, the supplied product's gallery counts and referral link, exact item-ID search, currency conversion and preference persistence. Initial mobile preview timeouts recovered. At 390px and 320px, the sample product gallery and menu were inspected. A grid minimum-width bug was corrected and both frames report no document overflow. The 320px language panel shows all 24 options within the viewport. These are sampled checks, not a full 24-language/device acceptance. Source checks verify route coverage, gallery provenance, 24 sitemap files, JavaScript syntax and disabled preview tracking.

## Recovery scripts

Refresh category listings with `python sync_catalog.py --refresh-listings`, reconcile the master index with `python sync_master_index.py`, then run `python finalize_catalog.py`. Read the corresponding coverage files before claiming completion. Seller data extraction checkpoints are in `gallery-state`; `sync_galleries.py` must be used only when the upstream service is available. Do not repeatedly retry upstream failures.

`translate.py` sends only product names, interface text and guide text to Google Translate. The user explicitly authorized this destination and payload on 2026-12-25. It never receives account passwords or order records. Translation checkpoints are in `translation-state`; retain them to avoid repeating work. Inspect `translation-coverage.json` for missing entries.

## Site-specific FAQ revision (2026-12-26)

The standalone FAQ now has 40 detailed questions across five topics. The homepage shows six relevant questions and links to the complete page. The bilingual editorial source is `faq-content.json`; `write_faq.py` regenerates the JavaScript questions and Chinese text, and `localize_faq.py` updates only FAQ translations without overwriting unrelated editorial translations. `faq-translation-coverage.json` is the FAQ coverage record.

The shared desktop header and mobile hamburger menu both include a direct FAQ link to `/faq/`. FAQ labels and translation coverage derive their question count from `faq-content.json`.

## Responsive and functional audit (2026-12-26)

Audited core routes at five viewport widths (320–1440px), all ten categories at desktop/mobile sizes, and all 24 locales across the homepage, listing, sample product, FAQ and guide. Fixed long translated title/link overflow, short-screen menu/picker clipping, search draft clearing and explicit URL language persistence. Added strict route matching, a 404 return action, localized page titles and active navigation. Functional checks covered search, sort, load more, columns, style previews, lightbox close/Escape, copy, referral URLs and mobile FAQ navigation. Full scope and existing catalogue/guide limitations are recorded in `project-memory.json`.


## 2026-12-26 full catalogue style audit

All 6,171 product/gallery manifest pairs validated by exact Weidian ID. 6,118 have verified style images and 6,164 have seller carousel images; 53 still lack verifiable distinct styles. See all-seller-style-coverage.json and seller-style-audit.csv. Sources and ID evidence are retained. No main/QC images are substituted. Image delivery uses per-product data, visible-area loading (3 requests/page), local cached files and the allowlisted image Worker. Six representative products passed 390px/1024px browser checks, including 40-style scrolling and recovered purchase IDs. Remote image decoding is not exhaustive: live API risk errors and CDN 429 halted bulk source checks.


## 2026-12-26 responsive/function audit

Unified the centered homepage, shared page title scale, section spacing, mobile two-column category cards and tablet navigation. Product panel sizes and two-row vertically scrolling styles remain uniform. Fixed optional gallery failures blanking the product, detached thumbnail requests blocking rerenders and repeated clipboard fallback inputs. Placed viewer close control inside its dialog. Browser QA: 36 shared-template/viewport checks; 96 FAQ checks across all 24 languages, 40 questions each; long-copy and RTL checks. Search, sorting, 48-to-96 pagination, grid selection, currencies, mobile menu, style selection, image viewer and copying passed. Full 6,171-product local route/ID/referral checks passed. See checks/ for results and resilience regression tests. Historical desktop guide screenshots and 53 missing verifiable style galleries remain explicit content limitations.


## Compact style spacing correction

User screenshot 7935992801 exposed stretched fractional grid tracks behind fixed-width thumbnails. Tracks now cap at 70px desktop/64px mobile and align at the logical start with 8px gaps. The outer style panel stays full width, two visible rows, 14px after actions, vertical overflow. Verified one real product for every style count 0–40 at 320/390/768/1024/1440px: 205 geometry checks; no horizontal overflow or gap/alignment failures. Six images of the reported product decoded and were visually checked.


## Full catalogue detail layout contract

Product-specific style overrides were consolidated. Every item uses a shared font/spacing/button/gallery/QC contract. Thumbnail columns now fit available width without squeezing square 70px desktop or 64px phone images; no-style entries hide the empty block. Short mobile titles no longer reserve three blank lines, while long titles cap at three display lines with full text scrollable. Missing-price text has its own readable size within the same price row. QC gutters and spacing are uniform and tighter. Browser geometry checked every one of 6,171 records at 320 and 1440 pixels (12,342 checks), plus 1,698 edge/translation checks at six widths over all 24 locales. No geometry failures remained. Geometry used lightweight image placeholders; 24 live product/viewport checks separately decoded real main images and exercised galleries. This does not assert that every external image currently loads. The 53 missing verified style galleries remain unresolved. See checks/detail-layout-final-audit.json and the complete per-ID inventory.


## Fill style rows before wrapping

The screenshot correction replaces artificial ceil(styleCount/2) columns. Style thumbnails now fill available columns (up to 6 desktop / 4 phone), then wrap. The viewport fits the actual row count up to two, with vertical scrolling beyond two rows. The reported six-style shoe now displays six 70px images in one row on desktop, instead of a narrow 3×2 cluster. Existing 8px gaps, square images and outer-panel alignment are retained. Repeated full catalogue geometry: 12,342 checks, plus 1,698 edge/locale checks; no failures.


## Whole-site overflow review

Reviewed nine page/listing states, 24 locales and 13 widths from 320 to 1440px, plus expanded FAQ/menu/picker states at 375px height. Fixed actual 320px privacy-heading overflow in German, Swedish and Russian; a Spanish 601px toolbar overflow; short-height navigation/picker overflow; and positioning of the clipboard fallback field. Final page geometry: 4,056 cases, no failures. Product edge regression: 1,704 cases, no failures, including the fallback input. Live app privacy/listing/menu/picker cases were also verified. All 6,171 product/gallery ID pairs and internal route/assets checks passed. See checks/whole-site-layout-review.json. Image availability limitations and the 53 remaining style gaps are unchanged.


## Catalogue pagination

Replaced Show more with numbered pages, Previous/Next and a direct page selector below the grid. Page size is 48; 6,171 records span 129 pages with 27 on the last page. Query, category, language and sorting are preserved while paging; sorting/search changes start on page 1. Controls and the FAQ instructions are localized in all 24 languages. Exhaustive unit checks prove no missing/duplicate records across all pages. Mobile page 64 layout and desktop sorted page 2 rendering were browser-verified; the local preview service stopped during last-page selection, so that browser navigation could not be completed.


## Search/pagination state verification

Completed 96 live category/language/sort cases at 320px and 1440px: 528 state observations over all 24 locales, all four category examples and all four sort modes; zero failures. Fixed category search submissions losing the category route and sort selection. Localized category aliases now remain recognized after switching languages. Actual global pages 128/129 were verified on phone and desktop: 48/27 records, no overlapping IDs and stable repeated navigation. Typed Chinese searches and changing the sort order also retain the query after paging. This resolves the earlier local-preview limitation on browser pagination verification. See checks/search-pagination-e2e.json. Preview analytics remain disabled.
