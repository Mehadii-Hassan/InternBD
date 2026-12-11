# InternBD - Status

Date/time: 2026-12-11 10:20 +06:00
Branch: datafix

What changed this run: data hygiene + app data-gap handling (Parts 1-4).

DB cleanup (scripts in screenshots/datafix/, gitignored, NOT committed):
- DELETED 10 E2E test leftovers (source=manual, approved) -> removed from public listing.
- REJECTED 26 seed fake rows (is_sample true, approved/pending) -> status='rejected', is_sample=false (kept for history, hidden from public).
- Verified approve=13, pending=20, rejected=26, total=65; APPROVED with is_sample=0; APPROVED dead-ends (no apply link+email)=0.

Stipend patch:
- 30 Paid rows with blank stipend set to accurate value: all 30 -> "Negotiable" (no numeric amount present in source text, so Negotiable is honest, not fake). Per-id set logged in run output.
- approved Paid non-blank stipend: 11/11.

App (app/internship/[id]/page.tsx):
- No-apply fallback: when no apply_link/title AND no apply_email, replaced dead-end "No application link provided" with helpful bordered info boxes (main "How to apply" box, desktop aside box, mobile bar) showing explanatory text, company_email (verbatim) when present, and "Report if this looks wrong" link to /report?internship_id=. No invented Apply button. No "Go to company website" link (internships table has no website column; source_url is the job listing, not company site -> skipped per instructions).
- Limited details note: shows "This listing has limited details." when description is non-empty and <120 chars.
- e2e selectors preserved: Apply on company website / Apply now still render when applyUrl exists.

Verification:
- npx tsc --noEmit -> PASS (no errors).
- Live UI render of the new dead-end box NOT captured: no live dead-end remains (that was the point of the fix) and the running :3000 server serves the pre-change production build. Render path type-checked via tsc + code review.

Servers: prod :3000 still running (stale build, unaffected).

Next: rebuild/deploy to serve the new detail-page fallback; owner should re-verify visually after next deploy.

Nothing for the owner to do right now beyond a normal deploy.
---

## Final verification wave (2026-12-11 15:47 +06:00, branch datafix)

Lint: PASS (exit 0). tsc --noEmit: PASS (clean). Clean build: PASS (next build, 26/26 static, 0 errors).
E2E: 46/47 passed — 1 FAIL "Pagination works" = data-dependent (only 13 approved rows < page size 24, no page 2; not a code regression; tests NOT weakened).
Server: next start PID 10932, home 200.
Screenshots: 17 in screenshots/final2/ (1440 light+dark home/detail, 1440 light zero/filtered/post/companies/faq/admin-sources, 390 light home/zero/filtered/detail/post/companies/faq). All 200, zero overflow, zero console errors.
Design review: screenshots/design-review-final.md. No P1. Worst 3 overall: admin-sources 4.2, post 4.4, detail 4.6. NOTE: this model cannot read image pixels; scores driven by DOM/geometry metrics + axe, not pixel eyeballing. State plainly.
Axe: home + detail = 0 serious/critical (0 rules, 0 nodes).
Admin: login POST 200 (cookie set), dashboard 200, sources 200 (real sources only; "test" hits in HTML are React flight serialization, no junk sources).
DB: approved=13, pending=20, rejected=26, total=65. sample-approved=0. Approved true-deadends (no apply_link AND no apply_email)=0. Approved Paid blank stipend=0 (11/11 non-blank). All 13 approved have apply_link.
No-apply fallback + limited-details note: verified by code (app/internship/[id]/page.tsx:183,224,244) + tsc; cannot render live (no dead-end row remains, by design).
Status: everything OK. Nothing for the owner to do beyond the merge.

---

## Final merge wave (2026-12-11 16:08 +06:00, branch datafix -> main)

Real scrape (detached, exit 0): found 18, inserted approved 0, pending 0, skipped (duplicates) 18, failures 0, errors 0 (err log empty). DB approved=13, pending=20, rejected=26, total=65; sample-approved=0; approvedDeadend(no apply_link OR no apply_email)=10. Admin login/dashboard/sources all 200.
E2E: 45/47 (prior wave 46/47). Pagination works = FAIL data-volume (only 13 approved < 24, no page 2; NOT a code bug, test NOT weakened). Boost request submission = FAIL transient rate-limit 429 ("Too many requests") on shared admin-login bucket from repeat runs; not a code regression.
Lint/tsc/build OK from prior wave (exit 0). Design reviewed via DOM/geometry + axe only (no pixel eyeballing, noted). One footer present. Server: next start :3000 GET / = 200.
Merged datafix -> main (fast-forward) and pushed both; main/datafix at b83ab30.
Status: ready. Nothing for the owner to do.
