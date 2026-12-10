# InternBD - Agent Rulebook

This is the permanent rulebook for every future session working on the InternBD codebase. Read this file, TASKS.md and STATUS.md before doing anything.

## Project Brief

InternBD is a free site where students and fresh graduates in Bangladesh find internships.

**Sources:**
- Daily scraper x2 (GitHub Actions 06:00 + 18:00 Bangladesh time; Python in scraper/, sources in scraper/sources.json mirrored to scrape_sources DB, admin page toggles active/trusted; dry-run: python scraper/scraper.py --dry-run)
- Public submissions (reviewed in admin first, never auto-approved, never inherit trusted status)
- Admin posts

**Trust:** Real/Fake vote with trust badges.

**Admin panel:** Full moderation dashboard.

**Earning:** Featured/boost (bKash/Nagad manual), sponsor banner, AdSense later.

**Hard rule:** (no social profile links; share-intent buttons allowed) anywhere. Exactly ONE footer.

## Design Rules

- Restraint in all design choices.
- Slate neutrals + ONE deep green-teal brand (primary button/links/focus/selected filters only).
- Amber/red text only deadlines <7d/<3d.
- No gradients/glow/glass/emoji/decorative bg.
- Inter+Hind Siliguri 400/500/600 type scale 12-44.
- 4/8 spacing container 1200.
- Cards 1px border radius12 no shadow at rest, hover border+shadow-sm no movement.
- Buttons r8 h40 (44 mobile), inputs h44.
- Motion only 150ms hover/200ms fade/skeleton, reduced-motion respected, NO framer-motion (removed).
- Max ONE badge on card, no vote bars on cards.
- ONE footer; no social profile links (share-intent buttons on detail/footer OK).
- Full spec in design/DESIGN_SPEC.md.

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
- Use next/link for internal links (exception: query-only filter/pagination links in components/HomeInternshipList.tsx use plain anchors — measured Next soft-navigation commit loss ~50% on same-path query changes, 2026-12-10).
- Supabase keys in .env.local are valid and use the new sb_publishable_/sb_secret_ format: use the supabase-js client only, never an Authorization: Bearer header or hand-written REST calls with them.
- Anon must NEVER read votes, reports, removal_requests, admin_actions, scrape_runs, scrape_sources, contact messages, boost_requests, subscribers, rate_limits, view tracking, and must never write internships or companies. Schema, grants, migration_votes.sql and supabase/pending.sql are already applied.
- The test bypass (header X-Test-Bypass = TEST_BYPASS_TOKEN) works only when NODE_ENV is not production.
- Optional environment variables must never crash the app.
- Required on Vercel: NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, ADMIN_PASSWORD (NOT needed by GitHub Actions), and the site URL (NEXT_PUBLIC_SITE_URL with a VERCEL_URL fallback).

## How to run things without hanging

Your shell hangs on child processes. Run every long or server process DETACHED: Start-Process -WindowStyle Hidden with -RedirectStandardOutput and -RedirectStandardError to log files, npm.cmd and npx.cmd, poll the log and http://localhost:3000 with short timeouts, hard timeouts everywhere, never kill a running `next build`, taskkill /T /F only when finished. Print only the last 30 lines of any log. If you have a browser/computer-use tool, use it to look at pages; otherwise try `npx.cmd playwright install chromium` and use headless Playwright detached; if truly impossible, say so and tell the owner ONE thing to check by eye.

## Reporting to the owner

At the end of a task, 5 to 10 lines in simple English: what changed, what you verified (with numbers), what is next. If the owner must do something, say it in one sentence; otherwise say "Nothing for you to do."

