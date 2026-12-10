# InternBD - Status

Date/time: 2026-12-11 00:28:30 +06:00
Branch: social-chat (merged to main in this run)

What changed:
- Social share buttons on detail pages (WhatsApp/Facebook/LinkedIn/X share-intent, copy link, copy post text) and footer share-intent buttons. No social profile links.
- Social auto-post script scripts/social-post.mjs + hourly workflow .github/workflows/social-post.yml, gated off (job runs only if a token secret is set). Secret names needed: FB_PAGE_ID, FB_PAGE_ACCESS_TOKEN, LINKEDIN_ACCESS_TOKEN, LINKEDIN_AUTHOR_URN, IG_USER_ID, IG_ACCESS_TOKEN (plus existing NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, NEXT_PUBLIC_SITE_URL).
- Support chatbot (components/SupportChat.tsx + lib/supportFaq.ts): launcher appears only after cookie choice so it never covers the cookie notice; on internship detail (mobile) launcher/panel sit above the sticky Apply bar.
- Local-live fix: single production server on :3000 only. Stale dev server on :3001 (PID 10012) and stale prod on :3000 (PID 11888) shared the same .next folder, which caused the unstyled-CSS bug. Never run dev (:3001) and prod (:3000) together - they share .next. Server left running: PID 9932 on http://127.0.0.1:3000/

Verified THIS run (2026-12-11 00:28:30 +06:00):
- Killed listeners on 3000/3001, ports confirmed free, then clean build after Remove-Item .next.
- Lint 0 errors; tsc --noEmit clean (exit 0 both).
- Production build OK: compiled successfully in 4.5min, static pages 26/26, route table printed (logs/build-social.log; transient Supabase ECONNRESET retries during page-data collection, build still completed).
- Server: GET / 200; CSS /_next/static/css/7cb70d1bb78e1bc6.css 200 (40796 bytes); port 3001 connection refused (nothing listening).
- Screenshots looked at: screenshots/final-live/home-1440.png (styled, green-teal primary, not unstyled), home-390.png, detail-1440-share.png (share buttons render clean in sidebar), chat-open.png, detail-390-chat.png (launcher above Apply bar, no overlap with the bar).
- Probes (screenshots/final-live/probe.mjs): detail share links Facebook Y, LinkedIn Y, WhatsApp Y, X/Twitter Y. Chat: launcher visible after Accept, bot reply contains Apply - snippet: "tap the blue Apply button - it opens the company website, or their email. Apply before the last date". Admin: POST /api/admin/login 200, GET /admin/dashboard 200, GET /admin/sources 200 and contains "Scrape sources".
- node --check scripts/social-post.mjs PASS (exit 0).
- E2E 47/47 passed, 0 failed (logs/e2e-social.log, finished 2026-12-11 00:23 +06:00 this run).

Deploy: not deployed - npx vercel whoami returned "Logged out" this run (logs/vercel-whoami.log), so no project check and no deploy were done.

Residuals:
- internbd.com still serves the old SPA until the owner logs in to Vercel and deploys (vercel login, then deploy --prod once env vars are set).
- FB/LI/IG tokens must be added as GitHub Secrets by the owner before auto-posting starts (workflow stays gated off until then). Instagram posting needs a business/creator account linked to the Facebook Page.
- Nothing else pending here.
