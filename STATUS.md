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