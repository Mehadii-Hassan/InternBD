# InternBD - Status

**Date:** 2026-12-06

**What works (verified this session):**
- Next.js 15.5.29 + Supabase app. ESLint flat config: 0 errors, 0 warnings (fixed unused `stats` var in app/internships/page.tsx:9).
- `tsc --noEmit`: 0 errors.
- Production build (`npm run build`): passes, all 4 `.next/` manifests present, 26 static routes generated.
- **Task 1 COMPLETE** — design fixes verified:
  - Hero centered: `flex flex-col items-center text-center` section above the list, inner column `mx-auto w-full max-w-3xl`, search form `sm:flex-row` centered under subhead, stats `justify-center`. Measured via DOM at 1034/1280px viewports: headline and form centers within 0–4px of viewport center (residual = scrollbar artifact).
  - Cards bigger: `p-7` (28px) padding, `w-14 h-14` (56px) company badge, title `text-[22px] font-bold line-clamp-2`, company `text-base font-medium` (16px), meta row `text-[15px]` with `w-[18px] h-[18px]` icons, stipend/deadline pill `text-[15px]`, `min-h-[260px]`, `gap-6` (24px), `border border-border/80` + `shadow-sm`, hover lift `group-hover:border-primary/50 group-hover:-translate-y-2`, staggered `animate-fade-in-up` once, Featured/Verified/Sample pins, deadline amber/red pills, bookmark, vote summary, dark mode. No clipped text.
  - Grid: 1 col mobile, 2 cols desktop next to sticky filter sidebar, 3 cols above 1536px via new Tailwind `3xl: '1536px'` screen (`3xl:grid-cols-3`; `@media (min-width:1536px)` confirmed in compiled CSS).
  - Footer Connect block removed: no "Connect" heading or "social media" block in Footer/about/contact/layout/JSON-LD; exactly one footer with a normal "Contact" link to /contact. Grep of site code for "Connect"/"social media" links = 0 (remaining matches are job-description content in data/internships.ts and status docs).
- Production boot (next start -p 3100, env from .env.local, never printed): all pages return 200 — /, /internships, /internships?category=Software%2FIT, real detail page /internship/a523fb0f-285d-4960-848f-a58c459c044b, /for-employers, /faq, /about, /contact, /privacy, /terms, /admin/login, /sitemap.xml, /robots.txt, /opengraph-image. Home HTML contains real internship titles (Aspiring AI/ML Engineer, Front-end Engineer, UI/UX Designer, AI Engineer Junior/Intern, Business Development Executive, Technical Talent Acquisition Intern, etc.).

**What is broken (carried over):**
- E2E: 3 tests failing from prior run (admin wrong password, boost request, job alert subscribe).
- Performance: Lighthouse medians need re-measurement (targets: perf 90+ desktop, 85+ mobile, SEO 100, a11y 95+).

**Next task:** Task 3 — get e2e running (scripts/e2e.mjs) and fix failing tests; add hero/card size/count tests. Awaiting "continue" before starting.
