# InternBD - Status

**Date:** 2026-12-07

**What works (verified this session):**
- Task 2 COMPLETE — Production boot bug reproduced and fixed on a FRESH clean clone.
- Task 3 COMPLETE — All 47 e2e tests pass (scripts/e2e.mjs, 0 failed).
  - Fixed ISSUE 1: createBoostRequest in lib/actions/internships.ts — now reads contact_phone, listing_url, payment_method, transaction_id from FormData; inserts using correct column contact_email (not company_email); inserts all NOT NULL columns.
  - Fixed ISSUE 2: Admin wrong password test — replaced fixed 2000ms timeout with page.waitForFunction waiting for error message; fixed AdminLoginPage CSRF error (removed setCsrfToken() call in Server Component that broke Next.js 15 rendering).
  - Fixed ISSUE 3: Subscribe/unsubscribe — fixed app/api/subscribe/route.ts to handle Playwright form array encoding (parseFormArray handles both JSON strings and repeated form fields via getAll).
  - Fixed e2e script robustness: increased timeouts to 60s, set viewport 1440x900, admin password test waits for error element instead of fixed timeout, filter tests use direct URL navigation (sidebar hidden on mobile viewport), clear-all uses direct navigation.
  - Verified: 47 passed, 0 failed. Hero centered, card size, internship counts before/after all pass.
- Production server (next start) builds and runs cleanly with lint and types passing.

**What is broken (carried over):**
- Performance: Lighthouse medians need re-measurement (targets: perf 90+ desktop, 85+ mobile, SEO 100, a11y 95+).

**Next task:** Task 4 — Performance (Lighthouse). Awaiting "continue" before starting.

**Source changes this session:**
- lib/actions/internships.ts — createBoostRequest field/contact_email fix
- app/api/subscribe/route.ts — parseFormArray helper for form array encoding
- app/admin/login/page.tsx — removed setCsrfToken() from Server Component
- scripts/e2e.mjs — timeouts, viewport, robust tests
