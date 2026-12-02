const ROUTES = {
  'article-customs': '/guides/hipobuy-customs-tax-vat-declaration-seizure-guide-2026/',
  'article-shipping-time': '/guides/hipobuy-shipping-time-delivery-usa-uk-germany-2026/',
  'article-review': '/guides/hipobuy-review-legit-safe-fees-qc-shipping-returns-2026/',
  'article-tracking': '/guides/hipobuy-tracking-order-status-not-updating-parcel-guide-2026/',
  'article-insurance': '/guides/hipobuy-insurance-compensation-lost-damaged-customs-parcel-guide-2026/',
  'article-1688': '/guides/hipobuy-1688-moq-mixed-variants-wholesale-order-guide-2026/',
  'article-rehearsal': '/guides/hipobuy-rehearsal-packing-weight-packaging-shipping-guide-2026/',
  'article-stock': '/guides/hipobuy-out-of-stock-refund-replacement-haul-recovery-2026/',
  'article-bundles': '/guides/hipobuy-bundle-quantity-set-qc-verification-2026/',
  'article-late-seller': '/guides/hipobuy-late-seller-warehouse-timing-split-parcel-2026/',
  'article-requote': '/guides/hipobuy-shipping-requote-price-cut-volumetric-coupon-audit-2026/',
  'article-electronics': '/guides/hipobuy-electronics-spec-qc-battery-shipping-workflow-2026/',
  'article-size': '/guides/hipobuy-size-verification-seller-chart-qc-measurement-2026/',
  'article-parcel': '/guides/hipobuy-parcel-scenario-planning-shipping-estimate-2026/',
  'article-returns': '/guides/hipobuy-return-exchange-evidence-warehouse-release-workflow-2026/',
  'article-w2c': '/guides/hipobuy-w2c-link-variant-seller-warehouse-exception-workflow-2026/',
  'article-payments': '/guides/hipobuy-two-payment-workflow-shipping-budget-2026/',
  'article-beginner': '/guides/hipobuy-buying-workflow-2026/',
  'article-qc': '/guides/hipobuy-qc-photos-explained/',
  'article-fees': '/guides/hipobuy-shipping-coupons-costs/'
};

const SLASH = new Set([
  '/guides',
  '/hipobuy-spreadsheet',
  '/hipobuy-qc-photos',
  '/hipobuy-shipping-calculator',
  '/hipobuy-fees',
  '/hipobuy-coupons',
  ...Object.values(ROUTES).map((x) => x.slice(0, -1))
]);

function redirect(request) {
  const url = new URL(request.url);
  let changed = false;

  if (url.protocol !== 'https:') {
    url.protocol = 'https:';
    changed = true;
  }

  if (['www.hipobuyvip.shop', 'hipobuyvip-shop.pages.dev'].includes(url.hostname)) {
    url.hostname = 'hipobuyvip.shop';
    changed = true;
  }

  if (SLASH.has(url.pathname)) {
    url.pathname += '/';
    changed = true;
  }

  return changed ? Response.redirect(url.toString(), 301) : null;
}

const currentLatest = `<div class="story-grid"><article class="story-card feature"><a aria-label="Read Hipobuy customs and tax guide" class="story-art numeral" href="${ROUTES['article-customs']}">20</a><small>CUSTOMS, VAT & DECLARATION · 14 MIN</small><h3><a class="story-title-link" href="${ROUTES['article-customs']}">Hipobuy Customs and Tax 2026: VAT, Declarations and Parcel Risk</a></h3><p>Prepare supportable declarations, check tax wording, match restricted goods to a route and preserve evidence for customs holds.</p><a href="${ROUTES['article-customs']}">READ STORY →</a></article><article class="story-card"><a aria-label="Read Hipobuy return policy" class="story-art checker" href="${ROUTES['article-returns']}">5D</a><small>RETURN POLICY · UPDATED OCTOBER 7</small><h3><a class="story-title-link" href="${ROUTES['article-returns']}">Can You Refund a Hipobuy Order? 5-Day Policy Explained</a></h3><p>Check eligibility, the 120-hour deadline, fees, seller approval, refund status and wallet timing.</p><a href="${ROUTES['article-returns']}">READ STORY →</a></article><article class="story-card"><a aria-label="Use Hipobuy shipping calculator" class="story-art percentage" href="/hipobuy-shipping-calculator/">KG</a><small>SHIPPING COST CALCULATOR · UPDATED</small><h3><a class="story-title-link" href="/hipobuy-shipping-calculator/">Hipobuy Shipping Calculator: Actual vs Volumetric Weight</a></h3><p>Estimate chargeable weight, then compare the route divisor, restrictions and final live price.</p><a href="/hipobuy-shipping-calculator/">USE CALCULATOR →</a></article></div><a class="mobile-all-guides" href="/guides/">VIEW ALL BUYER GUIDES →</a>`;

const currentAllGuides = `<div class="guide-hub-grid">
<a class="guide-static-link" href="${ROUTES['article-customs']}"><span>20 · OCTOBER 7, 2026 · CUSTOMS & TAX</span><b>Hipobuy Customs and Tax 2026: VAT, Declarations and Parcel Risk</b><small>Accurate declarations, tax wording, route restrictions, customs holds and claim evidence.</small></a>
<a class="guide-static-link" href="${ROUTES['article-shipping-time']}"><span>19 · SEPTEMBER 11, 2026 · DELIVERY PLANNING</span><b>Hipobuy Shipping Time 2026: USA, UK and Germany Delivery Guide</b><small>Seller dispatch, warehouse processing, route handover, customs and last-mile timing.</small></a>
<a class="guide-static-link" href="${ROUTES['article-review']}"><span>18 · SEPTEMBER 11, 2026 · INDEPENDENT REVIEW</span><b>Hipobuy Review 2026: Legit? Fees, QC, Shipping and Returns</b><small>Published workflow, seller risk, fees, QC, shipping, returns and evidence checks.</small></a><a class="guide-static-link" href="${ROUTES['article-tracking']}"><span>17 · SEPTEMBER 11, 2026 · TRACKING EVIDENCE</span><b>Hipobuy Tracking 2026: Order Status and Parcel Updates</b><small>Seller dispatch, warehouse status, parcel handover, carrier scans and customs delays.</small></a><a class="guide-static-link" href="${ROUTES['article-insurance']}"><span>16 · SEPTEMBER 11, 2026 · PARCEL CLAIM CONTROL</span><b>Hipobuy Insurance 2026: Lost, Damaged and Customs Claims</b><small>Protection terms, evidence, claim deadlines, exclusions and account-credit settlement.</small></a>
<a class="guide-static-link" href="${ROUTES['article-1688']}"><span>15 · SEPTEMBER 8, 2026 · 1688 WHOLESALE BUYING</span><b>Hipobuy 1688 MOQ Guide 2026: Wholesale Quantities, Mixed Variants and Seller Confirmation</b><small>MOQ rules, mixed variants, tiered prices, seller confirmation, warehouse receiving and landed-cost planning.</small></a><a class="guide-static-link" href="${ROUTES['article-rehearsal']}"><span>14 · SEPTEMBER 6, 2026 · REHEARSAL PACKING CONTROL</span><b>Hipobuy Rehearsal Packing 2026: Confirm Weight, Packaging and Shipping Before You Pay</b><small>Warehouse manifests, packing instructions, completed dimensions, chargeable-weight checks and shipping confirmation.</small></a><a class="guide-static-link" href="${ROUTES['article-stock']}"><span>13 · AUGUST 17, 2026 · STOCK & REFUND RECOVERY</span><b>Hipobuy Out-of-Stock Recovery 2026: Refund Ledgers, Replacement Links and Haul Deadlines</b><small>Seller stock cancellations, refund verification, fresh replacement links, warehouse deadlines and QC release gates.</small></a><a class="guide-static-link" href="${ROUTES['article-bundles']}"><span>12 · AUGUST 14, 2026 · BUNDLE & QUANTITY CONTROL</span><b>Hipobuy Bundle Verification Protocol 2026: Count Pieces, Match Sets and Stop Partial Orders Before Shipping</b><small>Set Maps, seller count questions, warehouse quantity gates and parcel-ready manifests.</small></a><a class="guide-static-link" href="${ROUTES['article-late-seller']}"><span>11 · AUGUST 12, 2026 · WAREHOUSE TIMING CONTROL</span><b>Hipobuy Late-Seller Control 2026: Warehouse Cutoffs, QC Holds and Split-Parcel Decisions</b><small>Arrival priorities, QC release states, seller-delay cutoffs and live split-parcel comparisons.</small></a><a class="guide-static-link" href="${ROUTES['article-requote']}"><span>10 · AUGUST 7, 2026 · SHIPPING RE-QUOTE AUDIT</span><b>Hipobuy Shipping Re-Quote Audit 2026: Price Cuts, Volumetric Weight and Coupon Fit</b><small>Current route quotes, chargeable weight, packaging tests, coupon fit and restricted-item checks.</small></a><a class="guide-static-link" href="${ROUTES['article-electronics']}"><span>09 · AUGUST 5, 2026 · ELECTRONICS CONTROL</span><b>Hipobuy Electronics Buying Protocol 2026: Specs, QC Tests, Batteries and Shipping Compatibility</b><small>Specifications, labels, function tests, battery checks and route compatibility.</small></a><a class="guide-static-link" href="${ROUTES['article-size']}"><span>08 · AUGUST 3, 2026 · CLOTHING SIZE CONTROL</span><b>Hipobuy Size Verification Protocol 2026: Seller Charts, QC Measurements and Exchange Gates</b><small>Seller charts, W2C records, targeted QC measurements, exchange deadlines and parcel-release checks.</small></a><a class="guide-static-link" href="${ROUTES['article-parcel']}"><span>07 · JULY 30, 2026 · PARCEL SCENARIO PLANNING</span><b>Hipobuy Parcel Scenario Planning 2026: Compare Compact, Protected and Split Shipping Plans</b><small>Compact, protected and split parcel comparisons using warehouse evidence, live routes and coupon checks.</small></a><a class="guide-static-link" href="${ROUTES['article-returns']}"><span>06 · UPDATED OCTOBER 7, 2026 · HIPOBUY RETURN POLICY</span><b>Can You Refund a Hipobuy Order? 5-Day Return Policy Explained</b><small>Five-day eligibility, 120-hour timing, published fees, seller approval and refund evidence.</small></a><a class="guide-static-link" href="${ROUTES['article-w2c']}"><span>05 · JULY 24, 2026 · W2C ORDER CONTROL</span><b>Hipobuy W2C Link Control 2026: Lock Variants, Seller Instructions and Warehouse Exceptions</b><small>Variant locks, seller questions, payment checks, warehouse exceptions and parcel compatibility.</small></a><a class="guide-static-link" href="${ROUTES['article-payments']}"><span>04 · JULY 22, 2026 · PAYMENT WORKFLOW</span><b>Hipobuy Two-Payment Workflow 2026: Avoid Shipping Cost Surprises</b><small>Two-stage payment planning, shipping budgets, coupon checks and refund records.</small></a><a class="guide-static-link" href="${ROUTES['article-beginner']}"><span>03 · JULY 17, 2026 · OFFICIAL-SOURCE WORKFLOW</span><b>Hipobuy Buying Workflow 2026: From Taobao or 1688 Link to Global Parcel</b><small>Purchasing, warehouse control, 90-day storage, QC decisions and route selection.</small></a><a class="guide-static-link" href="${ROUTES['article-qc']}"><span>02 · JULY 17, 2026 · QC EVIDENCE ENGINEERING</span><b>Hipobuy QC Photos Explained: A Decision Protocol for Shoes and Clothing</b><small>Identity, measurements, construction evidence, targeted requests and approval thresholds.</small></a><a class="guide-static-link" href="${ROUTES['article-fees']}"><span>01 · JULY 17, 2026 · COST &amp; CLAIM AUDIT</span><b>Hipobuy Shipping, Coupons and Costs: What Official Information Confirms</b><small>Coupon interpretation, displayed payments, storage scope, parcel billing and unconfirmed fees.</small></a></div>`;

const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': 'https://hipobuyvip.shop/#website',
      name: 'HipoBuyVIP',
      alternateName: ['Hipobuy Spreadsheet 2026', 'Hippo Buy Spreadsheet', 'Hippobuy Spreadsheet'],
      url: 'https://hipobuyvip.shop/',
      description: 'Independent Hipobuy spreadsheet research with updated W2C finds, QC photo guidance, shipping tools, fee analysis and coupon checks.'
    },
    {
      '@type': 'Organization',
      '@id': 'https://hipobuyvip.shop/#organization',
      name: 'HipoBuyVIP',
      url: 'https://hipobuyvip.shop/',
      description: 'Independent buyer education and product discovery resource. Not the official Hipobuy website.'
    },
    {
      '@type': 'ItemList',
      name: 'Hipobuy Buyer Guides',
      itemListElement: Object.entries(ROUTES).map(([key, url], index) => ({
        '@type': 'ListItem',
        position: index + 1,
        url: `https://hipobuyvip.shop${url}`,
        name: key
      }))
    }
  ]
};

const hub = `<section class="seo-topic-hub" aria-labelledby="seo-topic-title"><div class="container"><div class="seo-topic-heading"><div><span>CORE HIPOBUY RESOURCES</span><h2 id="seo-topic-title">Everything to check before placing an order</h2></div><p>Start with updated finds, then review warehouse evidence, chargeable weight, fees and coupon conditions using a separate focused tool.</p></div><div class="seo-topic-grid"><a href="/hipobuy-spreadsheet/"><span>01</span><b>Hipobuy Spreadsheet 2026</b><small>W2C links, categories and QC evidence.</small></a><a href="/hipobuy-qc-photos/"><span>02</span><b>Hipobuy QC Photos</b><small>What warehouse photos prove.</small></a><a href="/hipobuy-shipping-calculator/"><span>03</span><b>Shipping Calculator</b><small>Estimate chargeable weight.</small></a><a href="/hipobuy-fees/"><span>04</span><b>Hipobuy Fees</b><small>Separate every cost layer.</small></a><a href="/hipobuy-coupons/"><span>05</span><b>Hipobuy Coupons</b><small>Check thresholds and route scope.</small></a><a href="/guides/"><span>06</span><b>Buyer Guide Library</b><small>Browse all 20 independent guides.</small></a></div></div></section>`;

const navScript = `<script>function setActiveNav(hash){if(hash==='#coupons')document.querySelector('#coupons')?.classList.add('open');document.querySelectorAll('.nav-links a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')===hash))}document.querySelectorAll('.nav-links a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{const target=document.querySelector(link.getAttribute('href'));if(!target)return;event.preventDefault();if(link.getAttribute('href')==='#coupons')target.classList.add('open');target.scrollIntoView({behavior:'smooth',block:'start'});history.replaceState(null,'',link.getAttribute('href'));setActiveNav(link.getAttribute('href'));const nav=document.querySelector('.nav-links');if(window.innerWidth<=760&&nav)nav.removeAttribute('style')}));window.addEventListener('load',()=>{if(location.hash){setActiveNav(location.hash);setTimeout(()=>document.querySelector(location.hash)?.scrollIntoView({behavior:'smooth',block:'start'}),80)}});</script>`;

const style = `<style>
.review-independent-note{font:700 12px/1.5 Arial,sans-serif!important;color:#6e695f!important;border-left:5px solid #ff5538;padding-left:12px;margin:-12px 0 25px!important;max-width:650px}
.guide-hub-grid a.guide-static-link{border:1px solid #111;background:#fff;padding:20px;text-align:left;display:grid;gap:8px;box-shadow:5px 5px 0 rgba(17,17,17,.14);text-decoration:none;color:inherit}
.guide-hub-grid a.guide-static-link:hover{background:#bcff2e}
.guide-hub-grid a span{font:900 9px/1 Arial,sans-serif}
.guide-hub-grid a b{font:700 25px/1.08 Georgia,serif}
.guide-hub-grid a small{font:15px/1.4 Georgia,serif}
.story-grid a.story-art{display:grid;place-items:center;color:inherit;text-decoration:none}
.seo-topic-hub{padding:70px 0;background:#fffdf8;border-block:2px solid #101010}
.seo-topic-heading{display:grid;grid-template-columns:1fr 1fr;gap:34px;align-items:end;margin-bottom:28px}
.seo-topic-heading h2{font:700 44px/1 Georgia,serif;margin:8px 0 0}
.seo-topic-grid{display:grid;grid-template-columns:repeat(5,1fr);border-left:2px solid #101010;border-top:2px solid #101010}
.seo-topic-grid a{min-height:180px;padding:18px;display:flex;flex-direction:column;border-right:2px solid #101010;border-bottom:2px solid #101010}
.seo-topic-grid b{font:700 23px/1.05 Georgia,serif;margin:22px 0 10px}
@media(max-width:980px){.seo-topic-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:700px){
  .review-independent-note{font-size:10px!important;line-height:1.4!important;margin:-8px 0 18px!important}
  .lead-story h1{font-size:54px!important;letter-spacing:-3.5px!important}
  .seo-topic-hub{padding:36px 0}
  .seo-topic-heading{grid-template-columns:1fr;gap:8px;margin-bottom:15px}
  .seo-topic-heading h2{font-size:30px;line-height:1.03;margin-top:5px}
  .seo-topic-heading p{font-size:13px;line-height:1.38;margin:0}
  .seo-topic-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
  .seo-topic-grid a{min-height:108px;padding:11px 12px}
  .seo-topic-grid a:last-child{grid-column:1/-1;min-height:82px}
  .seo-topic-grid b{font-size:17px;line-height:1.05;margin:11px 0 5px}
  .seo-topic-grid small{font-size:11px;line-height:1.28}
}
</style>`;

const relatedGuideLinks = `<style>.related-guide-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.related-guide-grid a{display:grid;gap:7px;border:2px solid #101010;background:#fff;padding:16px;text-decoration:none}.related-guide-grid a:hover{background:#c8f43d}.related-guide-grid b{font:700 21px/1.15 Georgia,serif}.related-guide-grid span{font:15px/1.4 Georgia,serif;color:#37322d}@media(max-width:700px){.related-guide-grid{grid-template-columns:1fr}}</style><section class="article-section article-related" aria-labelledby="related-guide-title"><h2 id="related-guide-title">Continue with a focused Hipobuy guide</h2><div class="related-guide-grid"><a href="${ROUTES['article-shipping-time']}"><b>Hipobuy shipping time</b><span>Plan seller, warehouse, carrier, customs and last-mile timing.</span></a><a href="${ROUTES['article-returns']}"><b>Hipobuy return policy</b><span>Check the five-day window, 120-hour deadline, fees and evidence.</span></a><a href="${ROUTES['article-tracking']}"><b>Hipobuy tracking</b><span>Diagnose a seller, warehouse or parcel status that is not updating.</span></a><a href="${ROUTES['article-review']}"><b>Is Hipobuy legit?</b><span>Review fees, QC, shipping, returns and platform boundaries.</span></a></div></section>`;

function home(html) {
  html = html
    .replace(/<div class="story-grid">[\s\S]*?<\/article>\s*<\/div><button class="mobile-all-guides"[\s\S]*?<\/button>/, currentLatest)
    .replace('Three guides worth reading first', 'Latest three Hipobuy buyer guides')
    .replace('Latest three buyer guides', 'Latest three Hipobuy buyer guides')
    .replace('<h2>Three complete guides</h2>', '<h2>All buyer guides</h2>')
    .replace(/<div class="guide-hub-grid">[\s\S]*?<\/div>\s*<\/article>/, `${currentAllGuides}</article>`);

  for (const [panel, route] of Object.entries(ROUTES)) {
    html = html
      .replaceAll(`data-open-panel="${panel}" href="#${panel}"`, `href="${route}"`)
      .replaceAll(`href="#${panel}" data-open-panel="${panel}"`, `href="${route}"`)
      .replace(new RegExp(`<article class="embedded-panel seo-guide-panel" data-panel="${panel}">[\\s\\S]*?<\\/article>`, 'g'), '');
  }

  html = html
    .replace(/<title>[\s\S]*?<\/title>/i, '<title>Hipobuy Spreadsheet 2026: Updated W2C Finds & QC Tools</title>')
    .replace(/<meta\s+content="[^"]*"\s+name="description"\s*\/?>/i, '<meta content="Browse updated Hipobuy W2C finds, category links, QC guidance, fee checks and a volumetric shipping calculator. Independent buyer research for 2026." name="description"/>')
    .replace(/<meta\s+content="noindex,nofollow"\s+name="robots"\s*\/?>/i, '<meta content="index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" name="robots"/>')
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/i, `<script type="application/ld+json">${JSON.stringify(schema)}</script>${navScript}`)
    .replace(/<div class="topbar">[\s\S]*?<\/div>/i, '<div class="topbar">UPDATED OCTOBER 2026 · INDEPENDENT HIPOBUY BUYER RESEARCH · CHECK LIVE TERMS BEFORE ORDERING</div>')
    .replace(/<span class="edition">[\s\S]*?<\/span>/i, '<span class="edition">UPDATED OCTOBER 7, 2026</span>')
    .replace('<span class="story-label">THE BUYER\'S FRONT PAGE</span>', '<span class="story-label">UPDATED HIPOBUY SPREADSHEET · 2026</span>')
    .replace('<span class="story-label">HIPOBUY SPREADSHEET · 2026 EDITION</span>', '<span class="story-label">UPDATED HIPOBUY SPREADSHEET · 2026</span>')
    .replace('<h1>Find it.<br/><em>Check it.</em><br/>Ship it smarter.</h1>', '<h1>Hipobuy<br/><em>Spreadsheet</em><br/>2026.</h1>')
    .replace('Explore the Hipobuy Spreadsheet 2026 for organized W2C finds, QC photo guidance, shipping estimates, fee analysis and coupon checks. HipoBuyVIP is an independent research site, not the official Hipobuy website.', 'Browse updated Hipobuy W2C finds, product categories, QC checks and shipping tools. Compare links, inspect warehouse evidence and estimate chargeable parcel weight before ordering.')
    .replace('HipoBuyVIP turns scattered product links into useful buying context: W2C discovery, QC evidence, parcel-cost estimates and clear fee explanations.', 'Browse updated Hipobuy W2C finds, product categories, QC checks and shipping tools. Compare links, inspect warehouse evidence and estimate chargeable parcel weight before ordering.')
    .replace(/aria-label="Search SPREADSHEET products"/g, 'aria-label="Search the linked external product catalog"')
    .replace(/aria-label="Search products on SPREADSHEET"/g, 'aria-label="Search the linked external product catalog"')
    .replace(/aria-label="Search SPREADSHEET"/g, 'aria-label="Search external product catalog"')
    .replace('Search opens matching products in the SPREADSHEET catalog.', 'Search opens matching products in the linked external catalog. Return here to check QC, fees and shipping assumptions.')
    .replace('Search opens matching products in an external product catalog. HipoBuyVIP provides independent research and does not operate that catalog.', 'Search opens matching products in the linked external catalog. Return here to check QC, fees and shipping assumptions.')
    .replace('Browse the exact main-site categories', 'Browse Hipobuy spreadsheet categories')
    .replace('These labels and links mirror the current KakobuyMake category navigation.', 'Use these category shortcuts to explore the linked external product database, then return here for QC, fees and shipping checks.')
    .replace(/OPEN PRODUCT ON SPREADSHEET ↗/g, 'OPEN EXTERNAL PRODUCT ↗')
    .replace(/VISIT SPREADSHEET ↗/g, 'OPEN PRODUCT DATABASE ↗')
    .replace(/KAKOBUYMAKE PRODUCT FILE/g, 'EXTERNAL PRODUCT FILE')
    .replace(/OPEN PRODUCT ON KAKOBUYMAKE ↗/g, 'OPEN EXTERNAL PRODUCT ↗')
    .replace('Current colors, sizes, price and stock must be checked on KakobuyMake.', 'Current colors, sizes, price and stock must be checked on the linked external product page.')
    .replace(/<meta\s+content="[^"]*"\s+property="og:title"\s*\/?>/i, '<meta content="Hipobuy Spreadsheet 2026: Updated W2C Finds & QC Tools" property="og:title"/>')
    .replace(/<meta\s+content="[^"]*"\s+property="og:description"\s*\/?>/i, '<meta content="Updated Hipobuy spreadsheet research with W2C finds, QC checks, shipping tools, fee guidance and buyer guides." property="og:description"/>')
    .replace(/PREVIEW MODE\s*·\s*NOINDEX ENABLED/g, 'LIVE SITE · INDEXING ENABLED');

  const lead = '<p>Browse updated Hipobuy W2C finds, product categories, QC checks and shipping tools. Compare links, inspect warehouse evidence and estimate chargeable parcel weight before ordering.</p>';
  const note = '<p class="review-independent-note">HipoBuyVIP is an independent research resource and is not the official Hipobuy website.</p>';
  if (!html.includes('class="review-independent-note"')) {
    html = html.replace(lead, `${lead}${note}`);
  }

  if (!html.includes('class="seo-topic-hub"')) {
    html = html.replace('<section aria-label="Popular categories" class="ticker">', `${hub}<section aria-label="Popular categories" class="ticker">`);
  } else {
    html = html
      .replace(/<h2 id="seo-topic-title">[\s\S]*?<\/h2>/i, '<h2 id="seo-topic-title">Everything to check before placing an order</h2>')
      .replace(/<div class="seo-topic-heading">([\s\S]*?)<p>[\s\S]*?<\/p><\/div>/i, '<div class="seo-topic-heading">$1<p>Start with updated finds, then review warehouse evidence, chargeable weight, fees and coupon conditions using a separate focused tool.</p></div>');
  }

  return html.replace('</head>', `${style}</head>`);
}

export default {
  async fetch(request, env) {
    const responseRedirect = redirect(request);
    if (responseRedirect) return responseRedirect;

    const url = new URL(request.url);
    const response = await env.ASSETS.fetch(request);
    const contentType = response.headers.get('content-type') || '';
    if (!contentType.includes('text/html')) return response;

    const headers = new Headers(response.headers);
    headers.set('X-Robots-Tag', response.status === 404 ? 'noindex, follow' : 'index, follow');
    headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('X-Content-Type-Options', 'nosniff');

    const relatedGuideTargets = ['/hipobuy-spreadsheet/', '/hipobuy-qc-photos/', '/hipobuy-shipping-calculator/', '/hipobuy-fees/', '/hipobuy-coupons/'];
    if (!relatedGuideTargets.includes(url.pathname)) {
      // Stream committed HTML unchanged. This preserves the exact compressed
      // representation supplied by Pages and avoids decoding large documents.
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    }

    let html = await response.text();
    if (!html.includes('class="article-section article-related"') && !html.includes('class="related-links"')) {
      html = html.replace('<div class="article-end-actions">', `${relatedGuideLinks}<div class="article-end-actions">`);
    }

    headers.delete('content-length');
    // Let Cloudflare negotiate a fresh encoding for the rewritten body.
    headers.delete('content-encoding');

    return new Response(html, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }
};
