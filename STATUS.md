# InternBD - Status

**Date:** 2026-12-05

**What works:**
- Next.js 15.5.29 app with Supabase, production build compiles successfully
- Node 22.23.5, .nvmrc = 22, package.json engines = "22.x"
- SHOW_SAMPLE_DATA=true locally
- ESLint flat config: 0 errors, 0 warnings
- TypeScript: 0 errors (tsc --noEmit passes)
- Production build: all 4 .next/ manifests present
- 3 clean builds completed
- Route table: 29 static routes, 8 dynamic routes, 0 ISR routes (home uses revalidate=600)
- All key pages return 200: /, /internships, /internships?category=Software/IT, /internship/[id], /faq, /admin/login, /for-employers, /report
- Supabase pending.sql APPLIED: sponsor_banners, boost_requests, subscribers tables confirmed
- No LinkedIn/Facebook links anywhere (grep = 0 matches)
- Exactly one footer (Connect block removed)

**Task 1 COMPLETE:**
- Hero centered: section has flex flex-col items-center text-center, inner column mx-auto w-full max-w-3xl
- Cards larger: padding 28px, badge 56px, title 22px bold, company name 16px, meta 15px, stipend/deadline 15px, min-height 260px, gap 24px
- Grid: 1 col mobile, 2 col desktop next to sidebar, 3 col above 1536px
- Footer Connect block removed; "Connect" grep = 0 matches; Contact link preserved

**What is broken:**
- E2E: 3 tests failing from previous run (admin wrong password, boost request, job alert subscribe)
- Performance: Lighthouse medians need re-measurement (targets: perf 90+ desktop, 85+ mobile, SEO 100, a11y 95+)

**Next task:** Task 2 - Production boot bug: reproduce 500 on `/` with only required env vars, find real cause, fix, prove all pages return 200
