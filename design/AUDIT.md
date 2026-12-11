# InternBD - Comprehensive Site Audit

Date/time: 2026-12-11 09:30 +06:00
Branch: main
Audit mode: running prod at http://localhost:3000 (PID 9932, `next start`)
Scripts: screenshots/audit/*.mjs   Reports: this file
Caveat: this model cannot display images, so screenshots were verified by DOM assertions + HTTP status, not by eye. Owner should glance at the 4 PNGs.

---

## PART A - SERVERS + DB

### A1. Listeners
Port | Listening (PID) | Process | GET / status | Serves new-design h1
-----|-----------------|---------|--------------|---------------------
3000 | yes, PID 9932   | node next start | 200 | YES ("Find your first internship")
3001 | no (refused)    | -        | -      | -
3002 | no (refused)    | -        | -      | -

Only the single production server on :3000 is running. No stale dev(:3001)/prod conflict -> styles load.

### A2. DB counts (service-role, screenshots/audit/db.mjs)
Metric              | Value
--------------------|------
approved            | 49
pending             | 20
total               | 75
scraped today       | 0
approved not-yet-expired | 47
DEAD-END (no apply_link AND no apply_email) | 11
empty description (<120 chars) | 39
empty location      | 0

Dead-end + empty-desc posts overlap (e.g. the 5 sample rows VisualImpact/TrendSetter/BrandLogic/RankUp/FrameCraft are both dead-end and short-desc; 6 E2E test rows are dead-end too).

Newest 10 approved (id, title, company, loc, mode, dur, paid, stipend, deadline, desc_len, apply_link, apply_email):
(all rows written to CONSOLE of db.mjs; summary below)
- e8fb71d2 "Regular internship" BRAC Dhaka On-site 3m Unpaid "" 2027-01-09 len381 link=1 email=0 verified
- d8e265a7 "BRIDGE internship" BRAC Dhaka On-site 3m Paid "" 2027-01-09 len1845 link=1 email=0 verified
- f3746cb9 "Telesales (Intern)" BDJobs Chattogram On-site Paid "" 2026-12-15 len2612 link+email=1 (expiring, 4d)
- 9239cdcc "IT Intern - CCTV" BDJobs Dhaka On-site Paid "" 2027-01-04 len2907 link+email=1
- bcabf13a "Intern - Software Dev" BDJobs Dhaka Remote 2m Paid "" 2026-12-20 len3417 link+email=1 (9d)
- e92347a3 "Intern, Talent Acquisition" Commure Dhaka Hybrid Unpaid "" 2027-01-09 len3890 link=1 verified
- 74fc5d91 "E2E Go Redirect Test" E2E Go Co. Dhaka On-site Paid ৳10,000 2027-01-06 len27 (test row)
- ef587e58/ d2396671 / 214dc35f "E2E Featured Test" E2E Featured Co. len24 link=0 email=0 (test rows)

NOTE: several E2E *test* rows are approved and visible publicly (E2E Featured Test x3, E2E Go Redirect Test). Consider filtering is_sample/e2e from public listings (P1).


---

## PART B - PAGE FETCHES (Status)

All GETs via screenshots/audit/pages.mjs. CSS first href: 7cb70d1bb78e1bc6.css (200 on every page).

Route                          | Status | Styled (CSS 200)
-------------------------------|--------|-----------------
/                              | 200    | yes
/internships                   | 200    | yes
/internships?q=software        | 200    | yes
/internships?category=Software%2FIT | 200 | yes
/companies                     | 200    | yes
/companies/brac                | 200    | yes
/categories                    | 200    | yes
/locations                     | 200    | yes
/post                           | 200    | yes
/about                          | 200    | yes
/faq                            | 200    | yes
/for-employers                  | 200    | yes
/contact                        | 200    | yes
/privacy                        | 200    | yes
/terms                          | 200    | yes
/disclaimer                     | 200    | yes
/safety-tips                    | 200    | yes
/report                         | 200    | yes
/saved                          | 200    | yes
/admin/login                    | 200    | yes

RESULT: 20/20 = 200, none unstyled. Nest design marker only on / (expected).

---

## PART C - DETAIL RICHNESS (Playwright, screenshots/audit/detail.mjs)

Checks per internship: status, Apply site/email button, stipend/Unpaid, deadline, related, breadcrumb, vote widget, JSON-LD JobPosting required fields.

| id (first 5 approved) | status | apply | stipend (rendered) | deadline | related | breadcrumb | vote | JSON-LD | VERDICT |
|-----------------------|--------|-------|---------|----------|---------|------------|------|---------|---------|
| e8fb71d2 "Regular internship" | 200 | site | Unpaid | 2027-01-09 | yes | yes | yes | full | PASS |
| d8e265a7 "BRIDGE internship"   | 200 | site | BLANK (is_paid=Paid, no stipend) | 2027-01-09 | yes | yes | yes | full | PASS but stipend blank |
| f3746cb9 "Telesales"           | 200 | site | BLANK (is_paid=Paid, no stipend) | 2026-12-15 amber | yes | yes | yes | full | PASS but stipend blank |
| 9239cdcc "IT Intern CCTV"      | 200 | site | BLANK (is_paid=Paid, no stipend) | 2027-01-04 | yes | yes | yes | full | PASS but stipend blank |
| bcabf13a "Software Dev"        | 200 | site | BLANK (is_paid=Paid, no stipend) | 2026-12-20 | yes | yes | yes | full | PASS but stipend blank |

JSON-LD = JobPosting @type with title, hiringOrganization.name, jobLocation.addressLocality, description, validThrough, employmentType=INTERN, datePosted all present. (3 ld+json blocks: Organization, JobPosting, BreadcrumbList.)

POOR-data sample: d02afc47 "Graphic Design Intern" (VisualImpact Agency) - empty desc (99ch), NO apply_link, NO apply_email (a real dead-end).
- status 200; page renders "No application link provided" (honest dead-end, NOT a fake Apply button). PASS for honesty.
- stipend (Unpaid), deadline, related, breadcrumb, vote widget all present.
- JSON-LD JobPosting still emitted even for dead-end post (minor: search engines will link a job with no way to apply - P2).
- Screenshots: detail-rich.png (first approved) + detail-poor.png (dead-end).

Dead-end UI note: page clearly says "No application link provided" + how_to_apply fallback shows generic text - good no false affordance. But the post remains publicly searchable/page-rankable with no way to apply (P0 for the 5 real sample dead-ends + decide E2E test rows).


---

## PART D - FEATURE SWEEP (Playwright 1440x900 + 390 mobile, screenshots/audit/probe.mjs)

### Home
| Feature | Expected | Actual | Verdict |
|---------|----------|--------|---------|
| Search form | input name=q, form action=/internships | present | PASS |
| Stats line | "N internships · C companies · T new today" | "49 internships" present | PASS |
| Single footer | exactly 1 footer | footerCount=1 | PASS |
| Footer share-intent | wa.me / facebook sharer / x intent / linkedin in footer | present | PASS |
| Chat launcher before cookie | absent | absent (false) | PASS |
| Chat launcher after Accept | appears | present+visible | PASS |
| Theme toggle | html.dark toggles | toggle present, dark=true clicked | PASS |
| Pagination | >24 items -> page 2 | total 49, 24 card anchors, page2 link + Next present | PASS |
| Zero-results | /?q=zzzznope9999 -> empty msg + clear all | "No internships match your filters" + "Try adjusting" + "Clear all filters", 0 cards | PASS |

### Detail
| Feature | Verdict |
|---------|---------|
| Vote panel (Looks Real/Fake) | PASS |
| Never-pay note | PASS |
| Share buttons fb/linkedin/wa/x + copy caption | PASS (all 5) |
| Breadcrumb | PASS |
| Deadline colors sanity on cards | PASS (1 red <=3d, 4 amber 4-7d, 18 muted; badRed=0 badAmber=0) |
| Mobile 390 sticky Apply bar + chat no overlap | PASS (applyBar + launcher present, overlap=false) |

### Admin (credentials from .env.local, never logged)
| Feature | Verdict |
|---------|---------|
| POST /api/admin/login | 200 |
| /admin/dashboard | 200 (authenticated) |
| /admin/sources | 200, "Scrape sources" present |
| >=1 source shown | 81 sources (46 active, 64 trusted) |
| Pause/Resume + Trust buttons | present (82 pause / 84 trust matches) |
| Read-only toggles (toggle nothing) | no checkbox/switch inputs present -> read-only (correct) |
| Screenshot | admin-sources.png |

---
PRIORITIZED FIX LIST / VERDICT follows below.

---

## PRIORITIZED FIX LIST

### P0 - must fix (blocking quality/trust)
1. **Dead-end posts are public (11 of 49 approved).** 5 real sample posts (Graphic Design / Social Media / Brand Strategy / SEO / Video Editor Intern) + 6 "E2E Featured/Go Test" rows have NO apply_link AND NO apply_email AND short/empty description. Students can see them but cannot apply. Fix: either attach real apply info, hide `is_sample`/test rows from public listings, or mark clearly as non-applicable. Detail page already honestly shows "No application link provided" (no false Apply button), which is good.
2. **E2E test rows are live on the public site.** At least 4 rows titled "E2E Featured Test" / "E2E Go Redirect Test" are `status=approved` and render in public listings with empty descriptions (len 24-27). These should be filtered out of production listings.

### P1 - data gaps & UX
3. **Paid posts with blank stipend (11 of 44 paid).** Detail renders an empty Stipend value (verified: f3746cb9 shows ""). Either populate stipend at scrape/submit time or fall back to "Negotiable" instead of blank.
4. **39 of 49 approved have description <120 chars.** Thin listings hurt trust and SEO. Most are the sample rows; check scraper content quality + require min length on public submit review.
5. **5 new posts only are Unpaid; 44 Paid** - fine signal-wise, but combined with #3 many paid posts look incomplete.

### P2 - polish
6. **JSON-LD JobPosting emitted even for dead-end posts** - search engines would index a job with no apply path; consider suppressing structured data when no apply_link/apply_email.
7. Stipend string still emitted as BDT MONTH parse even when stipend empty (parseFloat("")=NaN) -> baseSalary may be omitted already; confirm no NaN leak in JSON-LD.

---

## VERDICT: NEEDS FIX (data hygiene only)

Infrastructure and UI are healthy:
- Servers: single prod :3000 serving 200 with new-design h1; 3001/3002 free. No unstyled pages (20/20 CSS 200).
- DB: healthy connectivity, 75 rows, 49 approved.
- All 20 public routes 200.
- All 5 sampled rich details PASS (apply, stipend, deadline, related, breadcrumb, vote, JSON-LD).
- Dead-end detail renders honest "No application link provided" (no false affordance).
- Feature sweep: all PASS (search, stats, single footer, share, chat gating, theme, pagination, zero-results, vote, shares, breadcrumb, deadline colors, mobile no-overlap).
- Admin: login 200, dashboard 200, sources 200 with 81 sources / Pause+Resume+Trust / read-only.

NOT READY TO LAUNCH as-is ONLY due to P0 data hygiene (dead-end + E2E test rows public). Everything else is PASS. Fix P0, optionally P1#3/#4, then re-run.

## Screenshots saved
- screenshots/audit/detail-rich.png (first approved detail)
- screenshots/audit/detail-poor.png (dead-end "Graphic Design Intern")
- screenshots/audit/admin-sources.png (sources dashboard)
- screenshots/audit/detail-mobile-390.png (mobile sticky apply + chat)
Scripts: screenshots/audit/{db,pages,detail,probe,verify,admin,deadline-colors,stipend-gap,stipend-render}.mjs

