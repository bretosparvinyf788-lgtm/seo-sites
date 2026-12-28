# LitBuy VIP — current production version

This directory contains only the current verified release for https://litbuyvip.net. Legacy root pages, old assets and guide folders, obsolete deployment instructions and superseded overrides have been removed.

## Build and deploy

Cloudflare Pages project: `litbuyvip-net`.
Root: `litbuyvip.net`; build: `python3 build.py`; output: `dist`; production branch: `main`.

The build reconstructs the current static site from the checksum-verified archive parts under `release/`. It uses only Python's standard library and requires no external downloads or credentials. The 12,085 original release files are checksum-verified before generating the 24 language sitemaps and sitemap index.

## Current behavior

- 5,971 catalog items, 24 languages, 25 detailed FAQ answers.
- English default on URLs without `lang`; explicit language selections remain in site links.
- The root sitemap indexes all 24 language maps; each includes all 5,986 page routes.
- Product carousel, style selection, QC galleries and referral links retained.
- Desktop and mobile guides each have 10 illustrated steps; desktop steps5–10 clearly identify official mobile interface references.
- GA4 `G-GSFDB3SB4S`; invitation code `E32JME4UQ`.
- Search-engine verification and redirects from old public URLs are included in the release.

Git history is preserved for the shared multi-site repository; this cleanup only replaces the current files of `litbuyvip.net` and does not change other sites.
