# InternBD - Status

Date/time: 2026-12-10 22:04:41 +06:00
Branch: scrape-v2

What changed (scraper v2):
- Daily scraper x2 via GitHub Actions 06:00 + 18:00 Bangladesh time. Python in scraper/, sources in scraper/sources.json mirrored to scrape_sources DB.
- 46 verified BD sources, ATS APIs, JS rendering, quality gate, env fix.
- Admin /admin/sources toggles active/trusted (DB governance). Junk-title filters.

Verified:
- Lint 0 errors, tsc clean (previous agent).
- Clean production build OK 2026-12-10: compiled OK, static pages 26/26, route table present, no Failed/Type error (logs/build-scrapev2.log).
- Pages 17/17 x 200: /, /internships, /post, /companies, /categories, /locations, /about, /faq, /for-employers, /contact, /privacy, /terms, /disclaimer, /safety-tips, /report, /saved, /admin/login.
- /admin/sources unauthenticated: 307 to /admin/login?redirect=%2Fadmin%2Fsources. Authed check PASS (screenshots/admin-sources-check.mjs): login 200, sources 200, contains "Scrape sources", contains Pause/Resume, contains Commure/Grameenphone. No toggles submitted.
- E2E 47/47 passed, 0 failed (2026-12-10 22:02 +06:00, logs/e2e-scrapev2.log).
- Live scrape: dry-run 42 candidates / 31 approve; run1 found 62, inserted 33 approved + 3 pending; 27 junk deleted; run2/run4 dedupe 0 junk reinserted; final DB approved 49, pending 20, scraped 35; sources 46 active.

Residuals:
- EBL portal 0 candidates. BDJobs category 0 today. Some sources 403/timeouts.
- Digest/telegram syntax-fixed, not live-run.

Next: scrape-v2 merged to main and pushed. Nothing else pending here.
