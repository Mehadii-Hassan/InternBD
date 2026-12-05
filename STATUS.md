# InternBD - Status

**Date:** 2026-12-05

**What works:**
- Next.js 15.5.29 app with Supabase, production build compiles successfully
- Node 22.23.5, .nvmrc = 22, package.json engines = "22.x"
- SHOW_SAMPLE_DATA=true locally
- ESLint flat config: 0 errors, 0 warnings
- TypeScript: 0 errors (tsc --noEmit passes)
- Production build: all 4 .next/ manifests present
- Route table: 29 static routes, 8 dynamic routes, 0 ISR routes (home uses revalidate=600)
- All key pages return 200: /, /internships, /internships?category=Software/IT, /internship/[id], /faq, /admin/login, /for-employers, /report, /privacy, /terms, /sitemap.xml, /robots.txt, /opengraph-image
- Supabase pending.sql APPLIED: sponsor_banners, boost_requests, subscribers tables confirmed
- No LinkedIn/Facebook links anywhere (grep = 0 matches)
- Exactly one footer (Connect block removed)
- Production boot with only required env vars: all 14 pages return HTTP 200, home HTML contains real internship titles

**Task 1 COMPLETE:** Design fixes - hero centered, bigger cards (28px padding, 56px badge, 22px title, 16px company, 15px meta/stipend/deadline, 260px min-height, 24px gap, darker border + subtle shadow), grid 1/2/3 columns, footer Connect block removed

**Task 2 COMPLETE:** Production boot bug - fresh clone + npm ci + build + next start with only 5 required env vars; all 14 pages return HTTP 200; home HTML has real internship titles (UI/UX Designer, AI Engineer, Technical Talent Acquisition Intern); bug does NOT reproduce with current code; nothing to fix

**What is broken:**
- E2E: 3 tests failing from previous run (admin wrong password, boost request, job alert subscribe)
- Performance: Lighthouse medians need re-measurement (targets: perf 90+ desktop, 85+ mobile, SEO 100, a11y 95+)

**Next task:** Task 3 - Real tests: get e2e running (scripts/e2e.mjs, all tests) and fix failing ones (admin wrong password with data-testid="admin-password", boost request form/action/table mismatch, job alert subscribe and unsubscribe). Add tests for hero and card size. Internship counts before and after a run must match.
