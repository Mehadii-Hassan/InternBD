# InternBD - Status

**Date:** 2026-12-05

**What works:**
- Next.js 15.5.29 app with Supabase, production build compiles successfully
- Node 22.23.5, .nvmrc = 22, package.json engines = "22.x"
- SHOW_SAMPLE_DATA=true locally
- ESLint flat config: 0 errors, 0 warnings
- 3 clean builds completed; all 4 manifests present
- Route table: 29 static routes, 8 dynamic routes, 0 ISR routes (home uses revalidate=600)
- All key pages return 200: /, /internships, /internships?category=Software/IT, /internship/[id], /faq, /admin/login, /for-employers, /report
- Supabase pending.sql APPLIED: sponsor_banners, boost_requests, subscribers tables confirmed
- No LinkedIn/Facebook links anywhere (grep = 0 matches)
- Exactly one footer

**What is broken:**
- Task 1 not yet started: hero centering needs verification, card sizes need updating, footer Connect block needs removal
- E2E: 3 tests failing from previous run (admin wrong password, boost request, job alert subscribe)
- Performance: Lighthouse medians need re-measurement (targets: perf 90+ desktop, 85+ mobile, SEO 100, a11y 95+)

**Next task:** Task 1 - Design fixes (hero centered, bigger cards, remove footer Connect block)
