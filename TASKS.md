# InternBD - Task Queue

## Queue (all unchecked)

- [x] 1. Design fixes requested by the owner (hero centered, bigger cards, remove footer Connect block, lint/tsc/build pass)
- [x] 2. Production boot bug: reproduce 500 on `/` with only required env vars, find real cause, fix, prove all pages return 200 (/, /internships, /internships?category=Software%2FIT, real detail page, /for-employers, /faq, /about, /contact, /privacy, /terms, /admin/login, /sitemap.xml, /robots.txt, /opengraph-image) and home HTML contains real internship titles
- [x] 3. Real tests: get e2e running (scripts/e2e.mjs, all tests) and fix failing ones (admin wrong password with data-testid="admin-password", boost request form/action/table mismatch, job alert subscribe and unsubscribe). Add tests for hero and card size. Internship counts before and after a run must match.
- [ ] 4. Performance: Lighthouse desktop and mobile (3 runs, raw JSON in reports/, medians) for home, detail page, /for-employers; fix real causes (LazyMotion, dynamic imports, LCP not starting at opacity 0, next/font, unique title and meta description on every route). Targets: performance 90+ desktop, 85+ mobile, SEO 100, accessibility 95+. Prove freshness: new approved internship shows on home within revalidate window, then delete test row.
- [ ] 5. Phase 5 scraper: research and VERIFY at least 20 more real Bangladeshi sources (public ATS JSON/RSS feeds, career pages, public Telegram channel web previews), never LinkedIn or Facebook; add to scraper/sources.json with verified_on dates; run scraper once; report sources ok/blocked/empty, internships found/inserted/duplicates, 5 real inserted rows; admin bulk approve/reject for pending scraped posts; failing-sources list.
- [ ] 6. Deploy preparation: verify vercel.json (framework nextjs only), .vercelignore, DEPLOY.md and corrected environment table; STOP and tell owner exact Vercel steps (needs his login). Do not deploy by yourself.
- [ ] 7. Launch support: LAUNCH.md with plan for sharing in student groups, ideas to earn from featured posts and sponsors (no social links on website itself).

## Recently completed (not a queue item)

- [x] 8. Data hygiene + app data-gap handling (branch datafix): deleted 10 E2E test rows, rejected 26 seed fake rows, set blank Paid stipends to accurate 'Negotiable' (30 rows), added no-apply fallback + limited-details note on detail page. Verified: approved=13/pending=20/rejected=26, 0 sample-approved, 0 approved dead-ends, 0 approved Paid with blank stipend (11/11 non-blank). tsc --noEmit clean. DB scripts kept untracked (screenshots/ gitignored). Live UI render of new fallback not captured (no live dead-end remains; running server serves pre-change build). MERGED datafix -> main (fast-forward) and pushed both at b83ab30 (2026-12-11). Final real scrape: 18 dup, 0 new approved, approved=13. e2e 45/47 (pagination data-volume, boost rate-limit 429). See STATUS.md final merge wave.

## Ideas

- Add a "Trusted Employer" badge for companies with multiple verified posts
- Add email digest for new internships in subscribed categories
- Add company profile pages with logo and about info
- Add application tracking for students (status: applied, interviewing, rejected, accepted)
- Add salary/stipend range filter
- Add "deadline this week" banner on home page
- Add PDF resume upload for direct applications
- Add WhatsApp share button (not a social link, just sharing)