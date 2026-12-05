# InternBD - Agent Rulebook

This is the permanent rulebook for every future session working on the InternBD codebase. Read this file, TASKS.md and STATUS.md before doing anything.

## Project Brief

InternBD is a free site where students and fresh graduates in Bangladesh find internships.

**Sources:**
- Daily scraper (GitHub Actions at 06:00 Bangladesh time = 00:00 UTC)
- Public submissions (reviewed in admin first, never auto-approved, never inherit trusted status)
- Admin posts

**Trust:** Real/Fake vote with trust badges.

**Admin panel:** Full moderation dashboard.

**Earning:** Featured/boost (bKash/Nagad manual), sponsor banner, AdSense later.

**Hard rule:** No LinkedIn or Facebook links anywhere. Exactly ONE footer.

## Design Rules

- White background in light mode, polished true-dark mode.
- Deep green-teal brand color used sparingly.
- Amber only for urgency.
- Hairline borders.
- Inter + Hind Siliguri fonts.
- Subtle Framer Motion animation (150 to 350 ms, prefers-reduced-motion respected).
- No purple/blue gradients, no glow, no glassmorphism, no emoji icons, no photos for posts.
- Must look like a senior designer made it, not AI-made.

## Working Style

1. Plan first (Architect mode).
2. Build (Code mode).
3. Fix bugs (Debug mode).
4. Then VERIFY.

After every task:
- Update TASKS.md (tick it).
- Rewrite STATUS.md.
- Commit and push.

Keep every chat reply short (under 15 lines).
Write long files in several smaller writes (an earlier session died from one huge response).
When a task is finished, continue with the next unchecked task by yourself.
Stop only for a real blocker that needs the owner (a login, a payment); then say exactly ONE instruction.


## Definition of done

A task is done ONLY with proof from THIS session: command output, status codes, test results, screenshots you looked at. Never claim anything works without running it. Never reuse old numbers. Never weaken tests, lint or audits. State failures plainly. If you cannot verify something (no browser, no permission), say exactly that in STATUS.md instead of saying PASS.

## Hard rules

- NEVER create or edit files inside .next by hand.
- NEVER set eslint.ignoreDuringBuilds or typescript.ignoreBuildErrors.
- Use next/link for internal links.
- Supabase keys in .env.local are valid and use the new sb_publishable_/sb_secret_ format: use the supabase-js client only, never an Authorization: Bearer header or hand-written REST calls with them.
- Anon must NEVER read votes, reports, removal_requests, admin_actions, scrape_runs, scrape_sources, contact messages, boost_requests, subscribers, rate_limits, view tracking, and must never write internships or companies. Schema, grants, migration_votes.sql and supabase/pending.sql are already applied.
- The test bypass (header X-Test-Bypass = TEST_BYPASS_TOKEN) works only when NODE_ENV is not production.
- Optional environment variables must never crash the app.
- Required on Vercel: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PASSWORD (NOT needed by GitHub Actions), and the site URL (NEXT_PUBLIC_SITE_URL with a VERCEL_URL fallback).

## How to run things without hanging

Your shell hangs on child processes. Run every long or server process DETACHED: Start-Process -WindowStyle Hidden with -RedirectStandardOutput and -RedirectStandardError to log files, npm.cmd and npx.cmd, poll the log and http://localhost:3000 with short timeouts, hard timeouts everywhere, never kill a running `next build`, taskkill /T /F only when finished. Print only the last 30 lines of any log. If you have a browser/computer-use tool, use it to look at pages; otherwise try `npx.cmd playwright install chromium` and use headless Playwright detached; if truly impossible, say so and tell the owner ONE thing to check by eye.

## Reporting to the owner

At the end of a task, 5 to 10 lines in simple English: what changed, what you verified (with numbers), what is next. If the owner must do something, say it in one sentence; otherwise say "Nothing for you to do."

