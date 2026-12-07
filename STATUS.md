# InternBD - Status

**Date:** 2026-12-07

**What works (verified this session):**
- Task 2 COMPLETE — Production boot bug reproduced and fixed on a FRESH clean clone (C:\Users\Mehedi\AppData\Local\Temp\internbd-fresh, branch main, no .env.local/node_modules/.next copied).
- Root cause: `next build` prerenders pages at build time and needs NEXT_PUBLIC_SUPABASE_URL + NEXT_PUBLIC_SUPABASE_ANON_KEY at BUILD time. Without them the worker exits code 1 ("supabaseUrl is required" on /categories), `.next/prerender-manifest.json` is never generated, and `next start` crashes with ENOENT on that missing file before serving anything.
- Fix: pass ONLY the required env vars (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PASSWORD, NEXT_PUBLIC_SITE_URL, SHOW_SAMPLE_DATA=false) to BOTH `next build` and `next start -- -p 3100` — nothing else. No source change required.
- Verified: npm.cmd ci OK; npm.cmd run build OK (prerender-manifest.json generated); next start "Ready in 4.1s".
- All 14 pages return 200: /, /internships, /internships?category=Software%2FIT, real detail /internship/a523fb0f-285d-4960-848f-a58c459c044b, /for-employers, /faq, /about, /contact, /privacy, /terms, /admin/login, /sitemap.xml, /robots.txt, /opengraph-image.
- Home HTML (123,915 bytes) contains real internship titles (Aspiring AI/ML Engineer, Front-end Engineer, UI/UX Designer, AI Engineer Junior/Intern, Business Development Executive / Trainee, Technical Talent Acquisition Intern, etc.) and real /internship/ links.
- Results written to C:\Users\Mehedi\AppData\Local\Temp\internbd-fresh\task2-results.txt

**What is broken (carried over):**
- E2E: 3 tests failing from prior run (admin wrong password, boost request, job alert subscribe).
- Performance: Lighthouse medians need re-measurement (targets: perf 90+ desktop, 85+ mobile, SEO 100, a11y 95+).

**Next task:** Task 3 — get e2e running (scripts/e2e.mjs) and fix failing tests; add hero/card size/count tests. Awaiting "continue" before starting.
