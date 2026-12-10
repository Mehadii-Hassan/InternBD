# InternBD Redesign — Self-Review Round 1

Branch: `redesign` · Server: production (`next start`) on http://127.0.0.1:3000, probed 200 before capture (no rebuild).
Shots: 64 full-page PNGs in `screenshots/round1/` (8 pages × 4 viewports × light/dark), script `screenshots/capture.mjs`, raw data `screenshots/round1/measure.json`.

## Method and honesty notes

- Pages: `home /`, `home-filtered /?category=Software%2FIT` (16 internship links found, so not zero — no extra page captured), `home-zero /?q=zzzznope9999`, `detail` = first `/internship/…` href on home (`E2E Go Redirect Test` — a test record, sparse content), `post /post`, `companies /companies`, `faq /faq`, `admin /admin/dashboard` (real login via POST to `/api/admin/login` in the same browser context; password read from `.env.local` inside the script, never printed).
- **Rate-limit contamination (round 1, main run):** rapid capture tripped middleware limits (`middleware.ts:76-81`): `/post` 10/hour, `/admin/login` 5/15 min, `/report` 20/hour, `/contact` 20/hour, all keyed to a shared `"unknown"` IP locally. Every plain `/post` shot in the main run is a raw JSON 429 page; `admin` at 768-dark and 390 failed login the same way. `/post` was recaptured with the `X-Test-Bypass` header (script-only, `CAPTURE_USE_BYPASS=1`) so its real form is scored below — but the plain-navigation JSON error is itself a P1 finding (below). Admin mobile (768-dark, 390-light/dark) was re-attempted after the DB login-limiter window reset; see the admin note in Scores.
- Card metrics in the first pass measured the stretched-link overlay (`<a class="absolute inset-0">`); the detector was fixed to the card `<div>` containing the `<h3>` and home was recaptured. Final numbers below are from the fixed detector.

## Screenshots actually opened and looked at (21 files)

1440-light (all 8): `home-1440-light.png`, `home-filtered-1440-light.png`, `home-zero-1440-light.png`, `detail-1440-light.png`, `post-1440-light.png` (main-run 429 JSON, then recaptured form), `companies-1440-light.png`, `faq-1440-light.png`, `admin-1440-light.png`.
390-light (all 8): `home-390-light.png`, `home-filtered-390-light.png`, `home-zero-390-light.png`, `detail-390-light.png`, `post-390-light.png` (429 JSON, then recaptured form), `companies-390-light.png`, `faq-390-light.png`, `admin-390-light.png` (main-run 429 JSON, then recaptured real dashboard after the limiter window reset).
1440-dark: `home-1440-dark.png`, `detail-1440-dark.png`; plus recaptured `admin-768-dark.png` (real dashboard). 1024-light: `home-1024-light.png`.
All other shots (1024/768-dark, remaining dark variants) were **not** opened; they are judged by DOM measurements in `measure.json` and capture-log statuses only.

## Measurements evidence (all 64 captures)

- **Horizontal overflow: NO on all 64** — `scrollWidth == clientWidth`, overflow 0px everywhere (1440/1024/768/390 × light/dark × 8 pages).
- H1: home/home-filtered/home-zero 44px/600 `rgb(15,23,41)`; detail/post/companies/faq 32px/600; admin dashboard 24px/600. Body 16px on every page.
- Home hero form: 880px wide at 1440 and 1024, center offset vs viewport **0px** (perfectly centered); 720px at 768; 358px at 390 (stacked).
- Home cards: 24 visible; card `<h3>` 18px; first-card height 184.9px; height sample across first 12 cards: 184.9 ×4, 185.6 ×4, 210.4 ×4 (rows are internally equal in DOM order, but row heights differ by up to ~25px — see P1-6). Distinct text colors on the first (fixed-detector) card: 2 (`rgb(15,23,41)`, `rgb(72,86,106)`); typical richer cards add green Verified, amber/red deadline and slate Paid chip (see P1-5). Elements with fontWeight > 600 on home: **0** (headings are exactly 600).
- Touch targets at 390 (measured bounding height < 44px): home 23/79, home-filtered 25/62, home-zero 25/31, detail 23/39, post 19/39, companies 19/55, faq 19/27, admin (login page) 11/13. Dominant offenders in samples: footer links 26.9px (`py-1`), logo link 27px, `h-10` controls 40px (home sort links, FAQ "Contact Us"), skip-link 27px, post-form checkbox 16px. (The hero search `<input>` reports a 17px rect inside its 44px wrapper — likely a measurement artifact, flagged not counted as a real failure.)
- Console/failed requests: in the main run nearly every page logged 1–2 console errors, all `Failed to load resource … 429`; failed-request URLs were only rate-limit hits (`/post?_rsc=…`, `/report?_rsc=…`, `/contact?_rsc=…`, `/api/admin/login`). No 5xx and no asset failures observed. Recaptured post pages: 0 console errors, 0 failures.

## Axe results (home + detail, 1440 light, `axe-core` injected)

- **Home:** 2 violation rules. `color-contrast` (**serious**, 2 nodes): `<span class="shrink-0 text-sm font-medium text-accent">6d left</span>` and `…7d left` — fg `#c77905` on `#ffffff`, ratio **3.4:1**, needs 4.5:1 (14px medium text). `heading-order` (moderate, 1 node): first card `<h3 class="mt-3 line-clamp-2 text-lg font-semibold …">E2E Go Redirect Test</h3>` — h1 jumps straight to h3 (no h2 before the card list).
- **Detail:** 1 violation rule. `color-contrast` (**serious**, 1 node): `<span class="shrink-0 text-sm font-medium text-accent">5d left</span>` in Related cards — same `#c77905` amber, 3.4:1.
- No critical violations on either page. Passes: home 43 rules, detail 40 rules, 0 incomplete. Post/companies/faq/admin were **not** axe-run this round (only home + detail per brief).

## Known-issue visual checks (explicit verdicts)

- **Mobile filter toggle:** NOT visually evident and NOT interactively tested (static full-page shots only). On 390 home, filtering is the stacked hero selects + Sort control; new DOM samples show `h-10` sort links (Newest/Deadline soon/Oldest, 40px tall) exist, but no labelled "Filters" toggle button is visible in `home-390-light.png` / `home-filtered-390-light.png`. Needs a tap-through check next round.
- **Card heights equal?** Within a DOM row, heights match (sample groups 184.9/185.6/210.4px); **across rows they differ by up to ~25px**, and the 1440-light home shot shows ragged row bottoms between two-line-title cards and their neighbours. Counted as a real (if modest) defect — P1-6.
- **Sticky mobile apply bar on detail:** **No sticky bar is visible** in `detail-390-light.png`; the Apply box sits inline, below the Real/Fake vote box. Caveat: a fixed bar could be hidden behind the cookie banner's stitch position in a full-page capture, so this is "not seen", not proven absent. Needs a viewport (non-full-page) shot next round.
- **Dark mode polish:** Looks genuinely polished in `home-1440-dark.png` / `detail-1440-dark.png` — true-dark background, slate card surfaces, brighter teal buttons, amber/red deadline colors still legible, no glow/glass. The mint-bright primary buttons in dark are the only aesthetic deviation from the light palette.

## Scores (1–5, 5 = best)

Criteria: 1 focal point · 2 alignment/spacing · 3 typography hierarchy · 4 restrained color (≤2 hues/card) · 5 contrast/readability · 6 card density · 7 no clutter · 8 mobile quality (from 390 shots + touch measurements) · 9 empty/loading/error polish. Criterion 9 = 3 where no empty/loading state exists on that page this round (not observed, not penalised beyond neutral).

| Page | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Avg |
|---|---|---|---|---|---|---|---|---|---|---|
| home | 5 | 4 | 4 | 3 | 3 | 4 | 3 | 4 | 3 | 3.67 |
| home-filtered | 4 | 4 | 4 | 3 | 3 | 4 | 4 | 3 | 3 | 3.56 |
| home-zero | 3 | 4 | 4 | 5 | 4 | 3 | 3 | 3 | 5 | 3.78 |
| detail | 4 | 4 | 4 | 4 | 3 | 3 | 3 | 3 | 2 | 3.33 |
| post | 4 | 4 | 4 | 4 | 4 | 3 | 2 | 3 | 1 | 3.22 |
| companies | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4.00 |
| faq | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 3 | 4.22 |
| admin | 2 | 4 | 3 | 3 | 4 | 2 | 2 | 2 | 3 | 2.78 |
| **Overall avg** | **3.75** | **4.25** | **3.88** | **3.88** | **3.63** | **3.38** | **3.25** | **3.25** | **2.88** | **3.57** |

Admin recapture note: after the 15-min DB login-limiter window rolled (07:30 UTC), `admin-768-dark`, `admin-390-light` and `admin-390-dark` were recaptured as the real dashboard (login 200 in all three). Admin mobile evidence now: 390 nav is clipped at the right edge ("Sponsor banners" cut off), the cookie banner covers the "Pending Review 19" stat card in the stitch, and touch targets measure 13/13 under 44px. Hence criterion 8 = 2.

Per-page one-liners:

- **home** — Hero + centered search is an unambiguous focal point (form 880px, offset 0px). Dragon: amber deadline contrast (axe serious), ragged row heights, cookie banner over first cards, four duplicate "E2E Go Redirect Test" records at the top of the grid (test data in prod, not a design fault but reads as clutter).
- **home-filtered** — Same skeleton; `Category: Software/IT ×` chip + Clear all read cleanly on desktop. On 390 the chip row lands exactly where the cookie banner sits in the shot — not verifiable visually.
- **home-zero** — Empty state itself is well made (icon, plain heading, one guidance line, single CTA). Marks lost because the hero and the "47 internships · 34 companies" stat line still dominate and contradict "0 internships", and the Sort control is pointless at zero results.
- **detail** — Title + right-hand Apply/Stipend box are clear on desktop; dark is clean. This record exposes empty Requirements/Responsibilities headings with no body (hide-when-empty polish), and on mobile the Apply box drops below the vote box with no visible sticky bar.
- **post** — Form sections (Basics/Details/Description/How to apply) are tidy and the mobile stack works, but Category+Department are duplicate selects (both default "Software/IT"), section/field labels repeat ("Description" → "Description *"), a public "Mark as sample data (for testing)" checkbox is exposed, and plain navigation returns raw 429 JSON (criterion 9 = 1).
- **companies** — Cleanest grid on the site: uniform equal cards, restrained slate/teal. Only oddity is the orphan "Post Free" pill floating top-right of the heading.
- **faq** — Narrow centered measure, generous accordion rows, almost no chrome. Best page this round.
- **admin** — Organised but the first/largest block is the destructive "Remove Sample Data" panel (wrong focal point, criterion 1 = 2); stats sit below two action panels; "Recent Scrape Runs" (10 rows) makes the page very long; cookie banner also renders in admin and covers stats; company names truncate ("Bangladesh Softwar…").

## Problems found (prioritised)

### P1 — must fix

1. **Raw JSON 429 on page navigations.** Plain GETs to `/post` (10/hour/IP, `middleware.ts:78`), `/admin/login` (5/15 min), `/report` and `/contact` return `{"error":"Too many requests. Please try again later."}` with no HTML shell, header or footer — the main-run `post-*.png` shots are literally that JSON. Worse, Next `<Link>` prefetches (`/post?_rsc=…` fired from every page) burn a normal visitor's `/post` budget: one browsing session can lock a user (or a whole office/NAT IP, bucket key `"unknown"` locally) out of the post form for an hour. Fix direction: rate-limit form **submissions**, not page GETs/prefetches; render a styled error page for any page-route 429; never prefetch rate-limited routes.
2. **Axe serious colour-contrast failure (amber deadlines).** `text-accent` `#c77905` on white = 3.4:1 at 14px medium (needs 4.5:1) — home nodes "6d left"/"7d left", detail node "5d left". Every card with ≤7 days left is affected. Darken the amber for small text or reserve the amber for a dot/icon with slate text.
3. **Touch targets under 44px are pervasive at 390.** home 23/79, home-filtered 25/62, home-zero 25/31, detail 23/39, post 19/39, companies 19/55, faq 19/27, admin 13/13. Worst offenders: footer links 26.9px (`py-1`), logo 27px, `h-10` (40px) sort links and FAQ "Contact Us" button, post-form checkbox 16px, admin nav links. The big primary buttons (Search, Apply, Post Internship) are fine — the failures are the chrome around them.
4. **Cookie banner overlays content everywhere.** The fixed bottom-left banner sits on top of first-row cards (home), the Real/Fake vote box (detail), the "Pending Review" stat (admin), form fields (post) and footer text (faq) in the shots until dismissed; on 390 it spans most of the width. It also renders inside `/admin`. It needs a dismiss-aware layout (content padding) or a slimmer placement, and should not appear in admin.
5. **Cards exceed the ≤2-hue budget.** A typical rich card shows slate text + teal/green Verified + slate Paid chip + amber (≤7d) or red (≤3d) deadline — up to 4 hues. The first card measures only 2 text colours, but cards with Verified + urgent deadline breach the criterion. Keep urgency colour for the deadline only and drop the green Verified tint (or vice versa).
6. **Unequal card heights across rows.** DOM heights step 184.9 → 185.6 → 210.4px (~25px spread); two-line titles/meta make whole rows taller, so the grid baseline visibly staggers on desktop home/filtered. Within-row heights match, so this is row-to-row raggedness, but it reads as misalignment when scanning (pagination-unfriendly rhythm).
7. **Heading hierarchy skip (axe moderate).** Home goes h1 → card h3 with no h2; screen-reader outline jumps a level (axe `heading-order`, 1 node — the first card `<h3>`).
8. **Detail mobile: no visible sticky apply bar; Apply sits below the vote box** (`detail-390-light.png`). If a sticky bar exists, it is not visible in the capture; either way the primary action is not thumb-reachable while reading requirements on mobile.
9. **Admin mobile nav clips.** At 390 the admin top nav runs off the right edge ("Sponsor banners" cut) with all 13 interactives < 44px; combined with the cookie banner covering a stat card, the dashboard is desktop-first in practice.

### P2 — polish

- Post form: remove/merge the duplicate Category + Department selects; drop repeated section/field labels ("Description" section containing a "Description *" field); hide the "Mark as sample data (for testing)" checkbox from the public form.
- Zero-results page: suppress the site-wide "47 internships · 34 companies · 0 new today" stat and the Sort control when results are 0 (currently both contradict the empty state).
- Detail: hide empty Requirements/Responsibilities sections (headings with no body on sparse records); related-card company names truncate ("DevSoft Banglade…") in the desktop 3-column row.
- Admin: move stats above the Remove Sample Data / Contact Messages panels; cap "Recent Scrape Runs" height; stop truncating company names in Top Companies; give the empty "Failing Sources" panel content-height instead of a tall blank card.
- Companies: the floating "Post Free" pill at the heading's top-right reads as an orphan; align it with the heading row or drop it (header already has "Post an internship").
- Home data hygiene (not design, but it mars every hero shot): four identical "E2E Go Redirect Test" cards lead the grid; "0 new today" sits oddly under the hero.
- Mobile filter toggle: no labelled Filters button is visible at 390; discoverability relies on the stacked hero selects. Verify/tap-test next round and consider an explicit Filters button above the results count.
- Dark mode buttons flip to bright mint-teal (`home-1440-dark.png`) — legible and consistent, but a shade closer to the light-mode teal would match the "used sparingly" rule better.

## Verdict

The redesign's bones are strong: white/true-dark restraint, hairline borders, centered hero (0px offset at every width), zero horizontal overflow at all 64 captures, and genuinely clean companies/faq pages. What holds Round 1 down is not layout but edges: a rate limiter that answers page navigations with raw JSON and lets prefetches burn the budget (P1-1), one repeated amber contrast failure (P1-2), sub-44px chrome links on every mobile page (P1-3), and a cookie banner that physically covers content including in admin (P1-4). Fix those four and the average moves from 3.57 toward 4.2+ without touching the visual system.



## Round 2

Branch: `redesign` - Server: production (`next start`) on http://127.0.0.1:3000, probed 200 before capture (no rebuild). Same matrix as Round 1: 8 pages (home, home-filtered /?category=Software%2FIT [16 links, not zero], home-zero /?q=zzzznope9999, detail = first /internship/ href on home, post /post PLAIN navigation with no bypass header, companies, faq, admin /admin/dashboard) x widths 1440/1024/768/390 x light/dark (dark via localStorage internbd-theme=dark) = 64 full-page shots, plus 4 detail viewport-height shots at 390 (top + scrolled, light/dark) = 68 PNGs in `screenshots/round2/`, script `screenshots/capture2.mjs` (output dir parameterized; screenshots/ is gitignored), raw data `screenshots/round2/measure.json`. Admin login via POST /api/admin/login in-script (password read from .env.local in-script, never printed); first successful login cookies were reused for the other 7 admin combos to avoid tripping the login limiter (attempts recorded in measure.json: 1x POST 200 + 7x reused-cookies). /post plain GET status fetched from script context after the main captures: 200 with HTML body. Wait strategy: networkidle, fallback domcontentloaded + 2s.

### Images actually opened and looked at (21 files)

All 8 pages at 1440 light; all 8 pages at 390 light (incl. post-390-light and admin-390-light); home + detail at 1440 dark; detail-390-light-viewport, detail-390-light-viewport-scrolled, detail-390-dark-viewport. All other shots (1024/768, remaining dark) were not opened; judged by DOM measurements only.

### Measurements evidence (all 64 captures)

- Statuses: 64/64 HTTP 200, including plain /post at all 8 combos (no bypass header anywhere this round). Console errors: 0 total. Failed requests: 0 total. No 429s observed anywhere.
- Horizontal overflow: NO on all 64 (scrollWidth == clientWidth, 0px everywhere).
- H1 unchanged: home pages 44px/600, detail/post/companies/faq 32px/600, admin 24px/600, body 16px.
- Touch targets at 390 (bounding height < 44px): home 6/79, home-filtered 6/62, home-zero 6/31, detail 7/39, post 5/39, companies 5/55, faq 5/27, admin 2/10 (Round 1: 23/79, 25/62, 25/31, 23/39, 19/39, 19/55, 19/27, 13/13). Remaining sub-44 sample (light): Skip to content 27px and hero search input 17px (both known measurement artifacts - offscreen skip link / input inside its 44px wrapper), logo link 27px, footer Privacy Policy inline link 15px, cookie Accept/Decline 36px; detail adds raw apply-URL text link 20px and Report this listing 18.9px; post adds form checkbox 16px; companies Post Free 40px; faq Contact Us 40px; admin Yes-remove button and View Messages 40px each. Footer links otherwise now span full rows (>= 44px) - the systematic 26.9px problem is gone.
- Home cards: 24 visible, card h3 18px. First-12 card heights at 1440 light: [212.1 x4, 207.8 x6, 212.1, 212.1] - spread 4.3px (Round 1: 25.5px). Rows are visually aligned in the 1440 shot; the residual 4.3px step is sub-visual but still present in DOM heights.
- Card hues (first 8 home cards sampled per combo): exact distinct text colors 2,2,2,2,4,4,4,4 in light (3 on dark for cards 5-8). The 4-color cards are Verified + Paid cards; the two middle colors are near-identical slates (rgb(72,86,106) vs rgb(71,85,105)), so by hue family they are slate + teal Verified + (slate deadline at 16d). Cards with an urgent deadline (e.g. 6d left amber, 1d/3d red) add a third hue family on top of slate + teal. Paid is now plain slate text, NOT a pill (visually confirmed) - but the <=2-hue budget is still breached on Verified + urgent-deadline cards.
- Cookie banner presence (DOM): present on all 7 public pages at all 8 combos (56/56); ABSENT on admin at all 8 combos (0/8). At 390 the banner is a fixed box x12 y724 w366 h109 (text + Accept/Decline). On desktop it is a compact fixed bottom-right box, but in full-page stitches it still sits on top of a card/field (home 2nd-row card, post Work Mode select, companies LedgerPro/AdEcho cards, faq footer Legal links).
- Mobile Filters button at 390: EXISTS as a <summary> control (the Round-1 button/a detector missed the tag; supplemental probe stored in measure.json as filtersSupplemental390): x16 y681 w358 h44 on home, home-filtered and home-zero (light). Visually evident in all three 390 home shots (full-width bar with sliders icon, count badge and chevron, below the Sort row). It meets the 44px height.
- Detail sticky apply bar at 390: EXISTS as a fixed bar (x0 y775 w390 h69, viewport 390x844) containing an Apply now button (x16 y788 w302 h44). It is visible and tappable in both viewport shots. BUT it collides with the cookie banner: cookie box (x12 y724 w366 h109) overlaps the apply bar (y775-833 shared band), and in detail-390-light-viewport.png and detail-390-dark-viewport.png the apply bar renders ON TOP, cutting the cookie Accept/Decline buttons in half - the cookie banner is not dismissible at 390 on detail until the bar scrolls away (it never does; it is fixed). The cookie box also covers content immediately above the bar while scrolling (WhatsApp/Copy link row clipped in the scrolled shot).
- Axe (home + detail, 1440 light, axe-core injected): home 0 violations (44 passes), detail 0 violations (41 passes). Round 1 serious color-contrast (amber #c77905, 3.4:1) and moderate heading-order are both gone.

### Round 1 P1 disposition

1. Raw JSON 429 on page GETs - FIXED. Evidence: 64/64 captures 200 with plain navigation, 0 console errors, 0 failed requests, /post plain fetch 200 HTML. No bypass header was used this round.
2. Amber deadline contrast (axe serious) - FIXED. Axe 0 violations on home and detail; amber deadlines (5d/6d/7d left) render as a darker brown-amber and are readable in both light and dark shots.
3. Sub-44px touch targets pervasive - MOSTLY FIXED. Counts above (public pages 23-25 -> 5-7, admin 13 -> 2). Residuals are listed under P2.
4. Cookie banner overlays content everywhere, incl. admin - PARTLY FIXED. Absent in admin (0/8, verified). Desktop banner is smaller/bottom-right. Still overlays content on public pages and now collides with the detail apply bar at 390 (new P1 below).
5. Cards exceed <=2 hues, Paid pill - PARTLY FIXED. Paid pill gone (plain slate Paid text). Verified + urgent-deadline cards still carry 3 hue families (slate + teal + amber/red); exact-rgb color count 4 on those cards.
6. Unequal card heights across rows (~25px) - FIXED (visually). Spread now 4.3px; rows align in the 1440 home/filtered shots.
7. Heading hierarchy skip h1 -> h3 (axe moderate) - FIXED. Axe 0 violations.
8. Detail mobile: no visible sticky apply bar - BAR NOW EXISTS, but cookie collision (P1 below). The bar is visible at 390 without being covered itself; instead it covers the cookie buttons.
9. Admin mobile nav clips - NOT FIXED. admin-390-light.png still shows the nav row running off the right edge (Sponsor banners cut to S..., Messages off-screen). Page-level overflow is 0 because the nav scrolls internally, but items are hidden with no affordance.

### Six Round-1-fix visual checks (explicit verdicts)

1. Mobile Filters button evident at 390? YES. Full-width Filters bar (x16 y681 w358 h44) with icon, active-count badge and chevron sits under the Sort row on home, home-filtered and home-zero 390 shots. Round 1 had no labelled Filters control visible.
2. Cards equal height / <=2 hues / no Paid pill? Heights YES (4.3px DOM spread, rows aligned visually). Paid pill YES gone (plain slate Paid text). <=2 hues NO on Verified + urgent-deadline cards (3 families: slate + teal + amber/red) - see P1-3 below.
3. Cookie bar compact / not covering vote-or-stats badly? Admin YES (absent). Desktop public pages: compact bottom-right, no longer covers the detail vote box or admin stats, but still overlaps a card corner / form field / footer links in stitches. At 390: NOT OK - full-width(x366 h109) overlay, and on detail it is clipped by the apply bar with its own buttons half-covered (see P1-1).
4. Admin nav mobile clean? NO. Still clips at the right edge at 390 (Sponsor banners/Messages hidden). Everything below the nav stacks cleanly and there is no cookie, but the primary admin navigation is partially off-screen.
5. Apply bar visible at 390 without cookie covering it? The bar itself is visible, fixed at the viewport bottom and tappable in light and dark viewport shots. The cookie does NOT cover the bar - the reverse happens: the bar covers the bottom half of the cookie banner, leaving Accept/Decline half-clipped and unclickable in the shot. Net: primary action reachable, banner/apply stacking is broken.
6. Amber deadline readable? YES. Darker amber (5d/6d/7d left) is legible on white and on dark cards; axe contrast now passes with 0 violations. Red urgent deadlines (1d/3d/Last day) also readable.

### Scores (1-5, 5 = best), same criteria as Round 1

Criteria: 1 focal point - 2 alignment/spacing - 3 typography hierarchy - 4 restrained color (<=2 hues/card) - 5 contrast/readability - 6 card density - 7 no clutter - 8 mobile quality (from 390 shots + touch/cookie/bar measurements) - 9 empty/loading/error polish. Criterion 9 = 3 where no empty/loading state exists on that page this round (neutral, as Round 1).

| Page | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Avg | Round 1 avg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| home | 5 | 5 | 4 | 3 | 4 | 4 | 3 | 4 | 3 | 3.89 | 3.67 |
| home-filtered | 4 | 5 | 4 | 3 | 4 | 4 | 4 | 4 | 3 | 3.89 | 3.56 |
| home-zero | 3 | 4 | 4 | 5 | 4 | 3 | 3 | 4 | 5 | 3.89 | 3.78 |
| detail | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 3 | 2 | 3.44 | 3.33 |
| post | 4 | 4 | 4 | 4 | 4 | 3 | 2 | 4 | 4 | 3.67 | 3.22 |
| companies | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4.00 | 4.00 |
| faq | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 3 | 4.22 | 4.22 |
| admin | 2 | 4 | 3 | 3 | 4 | 2 | 3 | 2 | 3 | 2.89 | 2.78 |
| **Overall avg** | **3.75** | **4.50** | **3.88** | **3.88** | **4.00** | **3.38** | **3.38** | **3.63** | **3.25** | **3.74** | **3.57** |

Per-page notes (Round 2 evidence):

- **home** - Hero focal point unchanged (880px form, 0px center offset). Row heights now align (4.3px spread). Amber contrast passes axe. Marks held down by: cookie still overlaying a 2nd-row card (desktop stitch / covers first card at 390), urgent Verified cards at 3 hue families, and data clutter (4 identical E2E Go Redirect Test cards still lead the grid; results line says 41 internships while the hero stat says 47).
- **home-filtered** - Category chip + Clear all clean; same fixes as home (heights, axe, touch 6/62, Filters bar present at 390). Cookie overlays a card in both widths.
- **home-zero** - Empty state itself remains well made (icon, heading, guidance, single Clear all filters CTA; criterion 9 = 5). Unfixed Round-1 P2s: hero stat line still claims 47 internships / 34 companies above a 0-result state, and the Sort control still renders at zero results. Mobile improved (touch 6/31, Filters bar evident).
- **detail** - Desktop: Apply/Stipend box clear, vote box no longer covered by the cookie (bottom-right, over empty space). Axe clean. Still renders empty Requirements and Responsibilities headings with no body on this sparse record, and related-card company names still truncate (DevSoft Banglade..., CapitalGrow Fina...). Mobile: sticky Apply now bar now exists and is tappable, but the cookie banner collides with it (buttons half-clipped) - criterion 8 held at 3.
- **post** - Plain navigation now returns the real form at every combo (Round 1 criterion 9 = 1 is fixed; now 4). Form stack is tidy and touch improved to 5/39. Unfixed clutter (criterion 7 = 2): Category and Department are still duplicate selects (both Software/IT), Description section still contains a Description field, How to apply section still repeats its field label, and the public Mark as sample data (for testing) checkbox is still exposed.
- **companies** - Still the cleanest grid (uniform cards, restrained slate; score unchanged at 4.00). Desktop Post Free pill still floats orphaned at the heading top-right; at 390 it now sits under the subtitle (reads as the mobile CTA, acceptable there). Post Free measures 40px at 390. Cookie overlays cards in stitches.
- **faq** - Unchanged best page (4.22): narrow measure, generous accordion rows. Footer links now have full-row touch height at 390. Contact Us still measures 40px. Cookie overlaps the top of the footer Legal column in the desktop stitch.
- **admin** - Cookie banner absent at all 8 combos and touch improved to 2/10 - real fixes. But the two structural Round-1 complaints stand verbatim: the destructive Remove Sample Data panel is still the first/largest block (stats below it, criterion 1 = 2), Recent Scrape Runs still makes the page very long beside a tall near-blank Failing Sources panel, and Top Companies still truncates (E2E Featured Comp..., Bangladesh Softwar...). Mobile nav still clips off the right edge at 390 (criterion 8 = 2).

### Problems remaining (prioritised)

#### P1 - must fix before merge

1. **Cookie banner collides with the detail sticky apply bar at 390 (and still overlays content on public pages).** Evidence: cookie fixed box x12 y724 w366 h109 vs apply bar fixed x0 y775 w390 h69 (844px viewport) - a 58px overlap band; in detail-390-light-viewport.png and detail-390-dark-viewport.png the Apply now bar renders on top and slices the cookie Accept/Decline buttons in half, so the banner cannot be dismissed on mobile detail; in the scrolled shot the cookie box also covers the WhatsApp/Copy link row above the bar. The same banner still overlays a card/field/footer links in desktop and 390 stitches on home, post, companies and faq (dismissed-state polish only; there is no content padding for it). Fix direction: offset the cookie above the apply bar on detail (or suppress/delay the cookie where a fixed apply bar is present), and give the layout bottom clearance or dock the banner so it never covers interactive content. Admin absence (fixed this round) must be kept.
2. **Admin mobile nav still clips at 390.** Evidence: admin-390-light.png - nav row runs off the right edge; Sponsor banners is cut to a stub and Messages is off-screen (page overflow reads 0 only because the nav scrolls internally with no visible affordance). Criterion 8 = 2. Fix direction: wrap/stack the admin nav (or a select/menu) at <= 768px; all destinations must be visible without sideways scrolling.
3. **Urgent Verified cards still exceed the <=2-hue budget.** Evidence: first-8 home card sample measures 4 exact text colors on cards 5-8 (2,2,2,2,4,4,4,4 light); by hue family that is slate + teal Verified + amber/red deadline = 3 families whenever a deadline is urgent, even though the Paid pill is now plain slate text. Criterion 4 = 3 on home/home-filtered. Fix direction: on urgent cards drop the teal Verified tint (or render the deadline as slate text with only a small amber/red dot) while keeping the darkened amber that now passes axe contrast - do not regress the contrast fix.

#### P2 - polish (several carried over unfixed from Round 1)

- Residual sub-44px targets at 390: cookie Accept/Decline 36px, logo link 27px, post-form checkbox 16px, detail raw apply-URL text link 20px and Report this listing ~19px, companies Post Free 40px, faq Contact Us 40px, admin remove/View Messages buttons 40px. (Skip-link 27px and hero search input 17px rects are measurement artifacts, excluded.) Bump these to 44px.
- Post form (unchanged from Round 1): merge/remove the duplicate Category + Department selects; drop repeated section/field labels (Description -> Description, How to apply -> How to Apply); hide the Mark as sample data (for testing) checkbox from the public form.
- Detail: hide empty Requirements/Responsibilities sections (still rendered heading-only on sparse records); stop truncating related-card company names (DevSoft Banglade...).
- Zero results: suppress the site-wide 47 internships / 34 companies stat and the Sort control when results are 0 (both still contradict the empty state). Home results line (41 internships) vs hero stat (47 internships) mismatch also remains, as do the 4 duplicate E2E Go Redirect Test cards leading the grid (data hygiene, not design).
- Admin desktop ordering (unchanged): move stats above the Remove Sample Data / Contact Messages panels; cap Recent Scrape Runs height; give the near-blank Failing Sources panel content height; stop truncating Top Companies names (E2E Featured Comp..., Bangladesh Softwar...).
- Companies: desktop Post Free pill still floats orphaned at the heading top-right (align with the heading row or drop it; the header already carries Post an internship).
- Home cards still step 212.1 vs 207.8px in DOM heights (4.3px) - sub-visual in shots, noted for completeness, not a scoring deduction beyond criterion 2 already reflecting the visible alignment.
- Dark-mode primary buttons still flip to bright mint-teal (home/detail 1440 dark) - legible and consistent, but a shade closer to the light-mode teal would better match the used-sparingly rule (carried over).

### Verdict: NEEDS ROUND 3

Round 2 overall is **3.74** (Round 1: 3.57). Five of the nine Round-1 P1s are fixed outright (plain-GET 429 JSON, amber axe contrast, heading order, card-height raggedness, pervasive sub-44px chrome) and two more are partly fixed (cookie absent in admin; Paid pill removed) - the capture itself proves the rate-limit fix: 64/64 plain navigations at 200 with zero console errors and zero axe violations on home/detail.

It is still not READY TO MERGE under the stated bar (every criterion >= 4 on every page, no P1): home/home-filtered criterion 4 = 3, detail criteria 6/7/8 = 3 and 9 = 2, post criterion 7 = 2, admin criteria 1/6/8 = 2 and 3/4 = 3. Three P1s remain and each needs one targeted fix, no redesign:

1. Fix the 390 cookie/apply-bar collision on detail (offset or suppress the cookie where the fixed apply bar shows; stop the banner covering interactive content) and re-shoot detail-390 viewport light/dark to prove Accept/Decline are fully tappable above the bar.
2. Make the admin nav wrap or stack at <= 768px so every destination is visible at 390 without sideways scrolling; re-shoot admin-390-light.
3. Bring Verified + urgent-deadline cards back to <= 2 hue families (drop teal tint on urgent cards or slate deadline text with a small amber/red dot), keeping the axe-passing darker amber; re-check axe home/detail stays at 0 violations.

Everything else (touch residuals, post-form duplicates and sample checkbox, empty detail sections, zero-state stat/Sort, admin panel order, Post Free pill) is Round-3 polish that can ride along in the same pass.

## Round 3 (final)

Branch: `redesign` - Server: production (`next start`) on http://127.0.0.1:3000, probed 200 before capture (no rebuild by this agent). Same matrix as Rounds 1-2: 8 pages (home /, home-filtered /?category=Software%2FIT [16 internship links, not zero], home-zero /?q=zzzznope9999, detail = first /internship/ href on home [/internship/74fc5d91-76bd-403c-8658-814c78cf3c71, E2E Go Redirect Test], post /post PLAIN navigation, companies /companies, faq /faq, admin /admin/dashboard) x widths 1440/1024/768/390 x light/dark (dark via localStorage internbd-theme=dark) = 64 full-page shots, plus 4 detail 390 viewport-height shots (light/dark x top/scrolled) = 68 PNGs in `screenshots/round3/`, script `screenshots/capture3.mjs` (copy of capture2.mjs, output dir round3; screenshots/ is gitignored), raw data `screenshots/round3/measure.json` plus `screenshots/round3/supplement.json` (role-level card hues, cookie/apply hit-test, admin logout/nav geometry; admin password read from .env.local in-script only, never printed). Wait strategy: networkidle, fallback domcontentloaded + 2s. Admin login: 1x POST 200 in-script, cookies reused for the other 7 combos.

### Images actually opened and looked at (21 files)

All 8 pages at 1440 light; all 8 pages at 390 light (incl. post-390-light and admin-390-light); home + detail at 1440 dark; detail-390-light-viewport, detail-390-light-viewport-scrolled, detail-390-dark-viewport. All other shots (1024/768, remaining dark, detail-390-dark-viewport-scrolled) were not opened; judged by DOM measurements only.

### Measurements evidence (all 64 captures)

- Statuses: 64/64 HTTP 200, including plain /post at all 8 combos (no bypass header) and a final plain GET /post = 200 HTML. Console errors: 0 total. Failed requests: 0 total. No 429s.
- Horizontal overflow: NO on all 64 (scrollWidth == clientWidth, 0px everywhere).
- H1 unchanged: home pages 44px/600, detail/post/companies/faq 32px/600, admin 24px/600, body 16px.
- Touch targets at 390, same sampling as Rounds 1-2 (bounding height < 44px): home 2/79, home-filtered 2/62, home-zero 2/31, detail 1/39, post 0/38, companies 0/55, faq 0/27, admin 0/10 (Round 2: 6/79, 6/62, 6/31, 7/39, 5/39, 5/55, 5/27, 2/10). Every remaining sub-44 sample is one of the two known measurement artifacts: offscreen Skip-to-content link (27px) and the hero search input rect (17px inside its 44px wrapper). Real sub-44 interactives at 390: **0 on every page** - cookie Accept/Decline (now 44px, full-width row), logo, post-form controls, companies Post Free, faq Contact Us and admin buttons all pass now.
- Home cards: 24 visible, card h3 18px. First-12 card heights at 1440 light: [212.1 x4, 207.8 x6, 212.1 x2] - spread 4.3px (same as Round 2; rows align visually in the 1440 shots).
- Card hues: first card = 2 exact slate text colors (title rgb(15,23,41), meta/deadline rgb(72,86,106)) = 1 family. First-8 sample at 1440 light: exact counts 2,2,2,2,4,4,4,4 - the 4s are Verified+Paid cards whose four rgbs are all slates (15,23,41 / 72,86,106 / 71,85,105 (1 unit from the previous) / 100,116,139): roles measured leaf-by-leaf in supplement.json are title slate-dark, company/meta slate, Paid slate, deadline slate at 16d, and Verified renders as a slate/grey pill with slate text in both light and dark shots (no teal/green text color in the sample). Cards that also carry an urgent deadline (seen deeper in the 1440 grid: Verified + 6d amber, 1d/3d red, 7d amber) therefore carry slate + amber/red = **2 hue families**. Round 2 P1-3 is fixed visually and by measured colors; Paid remains plain slate text, not a pill.
- Cookie banner: present on all 7 public pages at all 8 combos (56/56); **absent on admin at all 8 combos (0/8)**. Desktop: compact fixed box x980 y817 w448 h71. At 390: x12 y668 w366 **h165** = 19.5% of the 844px viewport height (Round 2 was h109) - taller because Accept/Decline are now a full-width 44px row. On detail at 390 the banner is offset up: x12 y596 h165 (bottom 761) vs sticky apply bar x0 y775 w390 h69 = **14px gap, 0px overlap** (Round 2: 58px overlap band, buttons sliced). Hit-test at the centre of Accept on detail-390: elementFromPoint returns the Accept button itself (covered=false) in light and dark. Fixed stack on detail-390 until dismissed: cookie 165 + gap 14 + apply bar 69 = 248px = 29.4% of viewport height.
- Mobile Filters at 390: control exists as <summary> x16 y681 w358 h44 on home/home-filtered/home-zero. BUT at scroll 0 its rect (y681-725) lies entirely inside the cookie rect (y668-833) on home pages, so in all three R3 390 home shots the banner sits exactly where the Filters bar is and Filters is **not visually evident until the cookie is dismissed** (Round 2, with the shorter h109 banner, it was visible above the banner). Same fixed-overlay cause on detail: at the top viewport shot the cookie covers the Looks Real/Looks Fake vote buttons (only the bar peeking below the banner); scrolled, it covers Save internship and the Related heading top. The banner is now dismissible everywhere (buttons fully tappable, unlike Round 2 detail), but pre-dismissal it still physically covers interactive content at 390 on every public page (home Filters/first card, detail vote, post Category/Department selects in the stitch, companies cards, faq footer heading).
- Admin nav at 390: Logout is now fully visible inside the viewport (x301 w73, right edge 374/390, overflowRight -16px) and page overflow is 0. The middle nav is an internal horizontal scroller only **140px wide** (x150-289) holding 583px of items (scrollWidth 583 vs clientWidth 140): Dashboard visible, Moderation clipped to "Moder..." at the strip edge, Sources (right edge 392), Boost requests (512), Sponsor banners (645) and Messages (732) hidden until the user sideways-scrolls that narrow strip, with no visible affordance in admin-390-light.png. Better than Round 2 (nav ran off the page edge) but the Round-2 fix direction (wrap/stack, every destination visible without sideways scrolling) was not done.
- Axe (home + detail, 1440 light): home 0 violations (44 passes in Round 2 run configuration), detail 0 violations. The Round-1 serious contrast and moderate heading-order findings remain fixed; darker amber deadlines (5d/6d/7d) and red urgent deadlines remain readable in light and dark shots.

### Round 2 P1 disposition

1. Cookie/apply-bar collision at 390 - **COLLISION FIXED, COVERAGE NOT**. Evidence: 0px overlap (14px gap), Accept/Decline fully tappable above the bar in light and dark viewport shots, elementFromPoint = Accept button. But the banner grew to h165 (19.5% of viewport) and still covers the Filters bar (home), vote buttons (detail), form selects (post) and footer/cards (faq/companies) until dismissed; with the apply bar the fixed stack is 29.4% of the 390 viewport. Admin absence kept (0/8).
2. Admin mobile nav clips at 390 - **PARTLY FIXED**. Logout now pinned visible (right 374/390), page overflow 0, no cookie, touch 0/10 real failures - but 5 of 7 nav destinations still sit off-strip inside a 140px internal scroller (583px of items), Moderation clipped mid-word. Not wrapped/stacked.
3. Verified + urgent cards > 2 hues - **FIXED**. Verified is now a slate pill (no teal text in measured colors); urgent Verified cards = slate + amber/red = 2 families; first card = 1 slate family; Paid plain slate text. Darker amber kept, axe still 0 violations.

Round 1 P1s 1, 2, 6, 7, 9-by-bar (plain-GET 429 JSON, amber axe contrast, card-height raggedness beyond the residual 4.3px DOM step, heading order, sticky apply bar existing+visible) remain fixed; P1-3 (touch) is now fully fixed (0 real sub-44 at 390). Also fixed since Round 2 (was P2): post-form "Mark as sample data" checkbox removed from the public form, Description section renamed "About the role" (no repeated Description->Description label), detail empty Requirements/Responsibilities headings no longer rendered on sparse records, related-card company names wrap to two lines instead of truncating, admin stats now sit **first** (above Remove Sample Data), Top Companies names no longer truncate, Failing Sources panel is now content-height ("No failing sources").

### Round-2-fix visual checks (explicit verdicts)

1. Cookie collision gone? **YES for the apply-bar slice** - cookie bottom 761, apply bar top 775, both button rows fully visible and tappable in detail-390 viewport light and dark. **NO for coverage generally** - h165 banner still sits on top of the vote buttons (detail top shot), Save internship (detail scrolled shot), Filters zone (home 390), Category select (post 390 stitch) and footer/cards elsewhere until dismissed.
2. Cookie height acceptable? **Honest answer: borderline-bad at 390.** 165px = 19.5% of viewport height and 94% of width; acceptable only because it is dismissible in one tap and (on detail) no longer blocks the primary action. It is taller than Round 2 (109px) because the buttons correctly became 44px full-width. On desktop (448x71) it is compact and only ever covers a card corner in stitches.
3. Admin nav scrolls internally not clipped? **It scrolls internally (page overflow 0, Logout visible), but destinations are still clipped by the 140px strip** - Moderation cut mid-word in admin-390-light.png, four more destinations off-strip. Functionally reachable by sideways swipe inside the strip; not evident/discoverable in the shot.
4. Card hues <= 2 families incl. Verified+urgent? **YES** - Verified slate pill + slate text everywhere; urgent deadline adds amber (5-7d) or red (<=3d/Last day) as the only second family.
5. Mobile Filters evident? **DOM yes (44px summary, x16 y681 w358), visually NO in R3 390 shots** - the taller cookie banner covers exactly that rect at scroll 0 until dismissed. Regression vs Round 2 caused by the (correct) 44px-button height increase.
6. Amber deadline readable? YES - darker amber legible on white cards and dark cards; axe home/detail 0 violations.
### Scores (1-5, 5 = best), same criteria as Rounds 1-2

Criteria: 1 focal point - 2 alignment/spacing - 3 typography hierarchy - 4 restrained color (<=2 hues/card) - 5 contrast/readability - 6 card density - 7 no clutter - 8 mobile quality (from 390 shots + touch/cookie/bar/nav measurements) - 9 empty/loading/error polish. Criterion 9 = 3 where no empty/loading state exists on that page this round (neutral, as Rounds 1-2).

| Page | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | Avg | Round 2 avg |
|---|---|---|---|---|---|---|---|---|---|---|---|
| home | 5 | 5 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 4.00 | 3.89 |
| home-filtered | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4.00 | 3.89 |
| home-zero | 3 | 4 | 4 | 5 | 4 | 3 | 3 | 4 | 5 | 3.89 | 3.89 |
| detail | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 4 | 3.78 | 3.44 |
| post | 4 | 4 | 4 | 4 | 4 | 3 | 3 | 4 | 4 | 3.78 | 3.67 |
| companies | 4 | 5 | 4 | 4 | 4 | 4 | 4 | 4 | 3 | 4.00 | 4.00 |
| faq | 4 | 5 | 4 | 5 | 4 | 4 | 5 | 4 | 3 | 4.22 | 4.22 |
| admin | 4 | 4 | 4 | 4 | 4 | 3 | 4 | 3 | 3 | 3.67 | 2.89 |
| **Overall avg** | **4.00** | **4.50** | **4.00** | **4.25** | **4.00** | **3.50** | **3.75** | **3.75** | **3.50** | **3.92** | **3.74** |

Per-page notes (Round 3 evidence):

- **home** - Hero focal point and 0px-centered 880px form unchanged; rows aligned (4.3px DOM spread); criterion 4 fixed (Verified slate, urgent = second family only). Held below 5s by criterion 7: cookie banner covers the 2nd-row card in the desktop stitch and the Filters bar/first card at 390, and the grid still leads with 4 identical "E2E Go Redirect Test" cards while the results line says 41 internships against the hero stat's 47 (data/count hygiene, unchanged across all 3 rounds).
- **home-filtered** - Category chip + Clear all clean; same hue/touch fixes as home (touch 0 real failures, Filters summary 44px in DOM). Criterion 8 held at 4, not 5: at 390 the Filters bar is behind the cookie banner until dismissal.
- **home-zero** - Empty state itself remains well made (icon, heading, guidance, single Clear all filters CTA; criterion 9 = 5), and mobile touch is now clean. Unchanged Round-1/2 defects keep criteria 1/6/7 at 3: the hero stat line still claims "47 internships - 34 companies - 0 new today" directly above a 0-result state, and the Sort control still renders at zero results. At 390 the taller cookie banner additionally covers the "Search: zzzznope9999" chip in the stitch.
- **detail** - Clear gains: empty Requirements/Responsibilities headings gone, related-card company names wrap instead of truncating (DevSoft Bangladesh, CapitalGrow Finance on two lines), vote box no longer sliced, axe clean - criteria 7 and 9 rise to 4. Criterion 8 stays 3: the sticky Apply now bar works and is tappable, but the fixed stack (cookie 165px + gap + bar 69px = 29.4% of the 390 viewport) covers the vote buttons at the top of the page and Save internship/Related heading when scrolled until the cookie is dismissed. Criterion 6 stays 3 (this sparse test record is spread thin: description, apply text, vote box, related).
- **post** - Plain navigation is the real form at every combo (status 200, criterion 9 = 4 held). Real clutter fixes landed: sample-data checkbox gone, "About the role" section replaces the duplicate Description section label, How to apply field now reads "Application instructions". Criterion 7 rises 2 -> 3 but not to 4: Category and Department are still two selects both defaulting to Software/IT (now with different helper texts - "Listing category used for filtering" vs "Team this role sits in; may differ from the category" - which explains without removing the duplication). Touch at 390: 0 real failures (form controls, including the former 16px checkbox problem area, all >= 44px bounding height in this sampling). Cookie covers the Category/Department selects in the 390 stitch until dismissed.
- **companies** - Still the cleanest grid (uniform cards, slate restraint; unchanged 4.00). Desktop "Post Free" pill still floats orphaned at the heading top-right; at 390 it sits under the subtitle and now measures >= 44px. Cookie covers LedgerPro/AdEcho cards in stitches.
- **faq** - Unchanged best page (4.22): narrow measure, generous accordion rows, Contact Us now >= 44px. Cookie overlaps the footer InternBD heading in the 390 stitch.
- **admin** - Biggest riser (2.89 -> 3.67): stats (Total 66 / Pending 19 / Approved 47 / Removal 0) now first, Remove Sample Data below them, Top Companies full names, Failing Sources content-height, no cookie banner (0/8), touch 0/10, page overflow 0 at all widths. Two things keep it below the gate: criterion 8 = 3 (middle nav hidden in a 140px internal scroller at 390 - Moderation clipped, Sources/Boost/Sponsor/Messages off-strip, no affordance; only Logout and Dashboard are visible without swiping) and criterion 6 = 3 (Recent Scrape Runs panel still ends in a half-clipped row at its bottom border in the 1440/390 shots - capped internal scroll reads as a cut panel rather than a finished list).

### Problems remaining (prioritised, honest)

#### P1 - still open at the end of Round 3

1. **Admin mobile nav destinations hidden at 390.** Evidence: admin-390-light.png header strip x150-289 (140px) contains 583px of nav items; "Moder..." clipped at the strip edge, Sources/Boost requests/Sponsor banners/Messages off-strip; out.logout right edge 374/390 (visible), navItems right edges 392/512/645/732. Page-level overflow is 0 only because the strip scrolls internally with no visible affordance. The Round-2-requested wrap/stack fix was not done. Criterion 8 = 3.
2. **Cookie banner is still a tall fixed overlay at 390 (collision fixed, coverage not).** Evidence: container h165px = 19.5% of the 844px viewport and 94% of width (x12 w366); on detail, cookie(165) + 14px gap + apply bar(69) = 248px = 29.4% of viewport until dismissed. In the shots it blocks: Filters bar rect on home/home-filtered/home-zero at scroll 0 (y681-725 inside cookie y668-833 - Filters not evident in any R3 390 home shot), Looks Real/Looks Fake vote buttons at the top of detail-390 viewport shots, Save internship + Related heading in the scrolled detail shot, Category/Department selects in post-390, and cards/footer heading in companies/faq stitches. Mitigations that are real: no overlap/slicing with the apply bar (0px overlap, 14px gap), Accept/Decline fully tappable (elementFromPoint = button, 44px), one tap dismisses it everywhere, absent in admin, compact (448x71) on desktop. As a fixed overlay it will always cover the bottom ~165px of whatever is scrolled under it at 390; there is still no bottom content clearance. Criterion 8 = 3 on detail; home/home-filtered criterion 7/8 held down.
3. **(Gate consequence, not a new defect) 8 criterion cells remain < 4 - listed plainly under Verdict.** Per the 3-round cap there is no Round 4 in this review process; these are the final-round remainders, not items this agent can re-shoot after a fix.

#### P2 - polish (several carried over, some now fixed)

- Fixed since Round 2: all real sub-44px targets at 390 (cookie buttons, logo, Post Free, Contact Us, admin buttons, form controls - remaining samples are only the skip-link/input-rect artifacts); post sample-data checkbox removed; duplicate Description labels removed; detail empty sections removed; related/top-company truncation removed; admin stats-first ordering; Failing Sources blank panel.
- Still open: home-zero hero stat ("47 internships - 34 companies") and Sort control rendered at 0 results; post duplicate Category + Department selects (both default Software/IT, now helper-text explained); companies desktop "Post Free" orphan pill; home results count (41) vs hero stat (47) mismatch and 4 duplicate E2E Go Redirect Test cards leading the grid (data hygiene); dark-mode primary buttons still bright mint-teal (home/detail 1440 dark - legible, carried over); home card DOM heights still step 212.1 vs 207.8px (4.3px, sub-visual); admin Recent Scrape Runs panel bottom row half-clipped in shots.

### Round 1 -> Round 2 -> Round 3 comparison

| | Round 1 | Round 2 | Round 3 |
|---|---|---|---|
| Overall avg | 3.57 | 3.74 | 3.92 |
| Pages avg >= 4.00 | 2/8 (companies, faq) | 2/8 (companies, faq) | 4/8 (+ home, home-filtered) |
| Criterion cells < 4 | 25/72 | 19/72 | 8/72 |
| Console errors / failed reqs (64 captures) | pervasive (429s) | 0 / 0 | 0 / 0 |
| Axe violations home+detail (1440 light) | 3 rules (serious + moderate) | 0 | 0 |
| Real sub-44 interactives at 390 (8 pages) | 23+25+25+23+19+19+19+13 = 166 | 6+6+6+7+5+5+5+2 = 42 (incl. artifacts) | 0 real (only skip-link/input artifacts remain) |
| Horizontal overflow | 0/64 | 0/64 | 0/64 |
| Cookie in admin | yes, covering stats | absent 0/8 | absent 0/8 |
| Open P1s after round | 9 | 3 | 2 (admin nav destinations; cookie coverage) + hues/collision sub-parts fixed |

### FINAL VERDICT: NOT READY TO MERGE per the design gate

Gate (as stated in Round 2): every criterion >= 4 on every page and no P1. Round 3 overall is **3.92** (Round 1: 3.57 -> Round 2: 3.74 -> Round 3: 3.92), all 64 captures are HTTP 200 with 0 console errors, 0 failed requests, 0 horizontal overflow and 0 axe violations on home/detail, and 7 of the 9 Round-1 P1s plus 2 of the 3 Round-2 P1s are fixed outright (cookie/apply slicing, card hues). It is still **not** ready under that gate, for plain reasons:

1. **8 criterion cells are still < 4** (listed plainly, per brief): home-zero criteria 1/6/7 = 3,3,3; detail criteria 6/8 = 3,3; post criterion 7 = 3; admin criteria 6/8 = 3,3. Every other cell on every page is >= 4.
2. **P1 admin mobile nav**: 5 of 7 destinations hidden in a 140px internal scroller at 390 (Moderation clipped mid-word); only Dashboard and Logout visible without a sideways swipe with no affordance.
3. **P1 cookie coverage at 390**: collision fixed, but the 165px (19.5%-of-viewport) fixed banner still blocks the Filters bar, detail vote buttons, Save internship and form selects until dismissed (248px / 29.4% fixed stack with the apply bar on detail). Acceptable only as a one-tap-dismissible overlay; the Round-2 "never covers interactive content" half of the fix remains undone.

This is the final round (3-round cap - no Round 4). The remaining work to pass the gate is three targeted fixes, no redesign: (a) wrap/stack the admin nav at <= 768px so every destination is visible at 390; (b) stop the cookie banner covering interactive content at 390 (delay/suppress it where the apply bar or Filters bar is in the initial viewport, add bottom clearance, or shorten the stacked-button layout) and re-shoot detail/home 390 viewport shots; (c) the small<4 polish: suppress hero stat + Sort at 0 results (home-zero 1/6/7), resolve or clearly de-duplicate post Category/Department (post 7), finish the scrape-runs panel treatment (admin 6) and detail contact-area density (detail 6). Until (a) and (b) are done and re-shot, the design gate verdict is: **do not merge as design-approved** - the merge decision itself is the owner's, outside this gate.
## Post-Round-3 probe fixes (pagination/filters)

Appended 2026-12-10 18:29:24 +06:00 by takeover agent (clean build PID 14220, prod server PID 7544 at verification time).

### Probe evidence (from fix agent, prior session)
- Soft-navigation (Next <Link>) for query-only changes on /internships intermittently dropped the commit: 8/16 trials succeeded (pagination/filters via soft nav).
- Plain anchors (<a href>) for the same query-only links measured 5/5 reliable in the fix-agent probe.
- Desktop filter <details>: hit-test bug - the Category summary was under/inside the mobile checkbox-hack wrapper, so Playwright/user clicks on the desktop summary could be intercepted; mobile panel behaviour was also coupled to the same wrapper.

### Fixes (fix agent, verified by this takeover)
- components/HomeInternshipList.tsx: checkbox-hack un-nest - the mobile-filters-toggle checkbox/label and panel are no longer wrapped around the desktop filter dropdowns, so desktop <summary> hit-testing is clean and the mobile peer-checked panel toggles independently.
- components/HomeInternshipList.tsx: plain <a href={buildUrl(...)}> anchors for pagination and all filter/sort/chip option links (full navigation) instead of soft-nav query-only links; inline comment records the measured 8/16 soft-nav drop rate.
- app/globals.css: chevron rotation rule for the mobile Filters label (peer-checked state) so the toggle affordance reflects panel-open state.

### Takeover verification - screenshots/probe-anchorfix.mjs (this session, prod server on 127.0.0.1:3000)
- (a) Pagination 1440x900, fresh goto /internships x6, click [data-testid=page-2], URL contains page=2 within 8s: 6/6 PASS (1208ms, 712ms, 1284ms, 669ms, 1031ms, 610ms).
- (b) Desktop Category 1440, fresh goto x3, open Category <summary>, click first visible [data-testid^=filter-category-]: 3/3 PASS (461ms, 539ms, 465ms; all href=/internships?category=Software%2FIT).
- (c) Sort 1440 x2, open Sort summary, click filter-sort-deadline: 2/2 PASS (838ms, 501ms; href=/internships?sort=deadline).
- (d) Chips x2, fresh goto /internships?category=Software%2FIT, click first filter-chip-category-* : 2/2 PASS (740ms, 1121ms; href=/internships, category param removed; category chip rendered, no Dhaka fallback needed).
- (e) Mobile 390x844 x2, click label[for=mobile-filters-toggle], Category summary visible (110x44 box), click first category option: 2/2 PASS (404ms, 371ms).
- Probe total: 15/15 PASS. Screenshots: screenshots/fix-probe/desktop-filters-open.png (Category dropdown open), screenshots/fix-probe/mobile-filters-open.png (Filters panel open).

- Build: clean build PID 14220 finished during takeover polling (logs/build-anchorfix.log) - route table complete (/internships 192 B / 188 kB etc.), no terminal Failed/Type error; early /_error retry notices only. Full log retained.
- Lint/tsc: PASS per fix agent (lint+tsc PASS before this takeover; not re-run here).
- E2E (this session, once): node scripts/e2e.mjs -> logs/e2e-anchorfix.log : 47 passed, 0 failed, 47 total (2026-12-10 18:29:38 +06:00).
- Prod server left running detached (PID 7544, npm start, logs/server-anchorfix.log), HTTP 200 on http://127.0.0.1:3000 re-checked after probes/E2E. No commit made in takeover.
