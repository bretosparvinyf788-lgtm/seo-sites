# LitBuy VIP production release

Verified release of the current LitBuy VIP website for https://litbuyvip.net.

- 5,971 products, 24 interface languages, 25 detailed FAQ answers.
- Real product galleries and QC source records; source gaps remain explicit.
- Both guides have 10 illustrated steps. Desktop steps 5–10 use explicitly labeled official mobile interface references.
- GA4: G-GSFDB3SB4S. Referral code: E32JME4UQ.

## Cloudflare Pages

Keep the existing project and domain binding. Set root directory to `litbuyvip.net`, build command to `python3 build.py`, and output directory to `dist`.

`python3 build.py` verifies every archive part and the complete SHA-256 checksum, extracts the complete static release, checks the catalog and required routes, and writes `dist/`. It uses Python's standard library and needs no network downloads or credentials.

The release package is split into small binary parts in `release/`; `release/release.json` identifies the exact source commit and checksums. The original output is included in full, with the Bing verification file retained and old top-level routes redirected to the replacement pages. No account credentials are included.

## Publish status

The deployment branch prepares the complete release. Production cutover requires the Cloudflare account that owns litbuyvip.net; a source commit alone does not certify that the custom domain has updated.
