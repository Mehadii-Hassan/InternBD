# InternBD Scraper

Collects internships from Bangladeshi company career pages, ATS feeds and job
boards, then writes them to Supabase. No LinkedIn or Facebook sources, ever.

## How sources work now

- The live source list is the `scrape_sources` table in Supabase. The scraper
  loads rows marked active there.
- `sources.json` in this folder is the seed/extras file: new entries are merged
  into the table, and its `settings` block (delay/timeout/retries/user-agent)
  is applied when no DB value overrides it.
- Admin toggles in the panel (active on/off, trusted on/off) are respected and
  win over the JSON defaults. Turning a source off stops it being scraped.
- Current seed: 46 sources, 39 trusted, all with `verified_on: 2026-12-10`
  (probe: `screenshots/scrape-probe-results.json`, 70 URLs).
- Removed 2026-12-10 (dead/blocked, re-verified): Nestle Bangladesh (404/403),
  Square Pharmaceuticals (525/404), Partex Group (fetch failed), Anwar Group
  (404), Transcom Group (500). City Bank was kept: `citybankplc.com/career`
  returns 200 (redirects to `/p/careers`).
- Re-verify any list with `node screenshots/verify-sources.mjs` (Chrome UA,
  12s timeout, concurrency 4; prints every non-2xx/3xx URL).

## Parser types

| Type | How it works | Extra fields |
|------|--------------|--------------|
| `ats_json` | Lever public JSON API | `lever_site` |
| `ashby_json` | Ashby posting-board JSON API | `ashby_slug` |
| `smartrecruiters_json` | SmartRecruiters postings JSON API | `smartrecruiters_company` |
| `html` | Generic HTML career-page scraping | `company`, optional `default_location` |
| `html_js` | HTML rendered with Playwright (JS shells) | `render_js: true` |

Every entry: `name`, `url`, `type`, `is_trusted`, `company`, `verified_on`,
plus the type extra above where needed.

### Keywords

A post is kept when its title signals an internship/entry role (intern,
trainee, junior, graduate, apprentice, entry-level, stipend) or a Bangladesh
location/company signal matches the source. New v2 keywords widen the net
beyond the literal word "intern" so trainee/junior/graduate posts are kept.

## Quality gate v2

- Trusted source + verified post -> auto-approved.
- Untrusted source but strict-quality verified post -> auto-approved.
- Everything else -> pending for admin review. Nothing from an untrusted
  source is published unverified.

## Running

```bash
cd scraper
pip install -r requirements.txt
playwright install chromium   # needed for html_js sources, and ashby_html legacy
python scraper.py --dry-run                        # no writes
python scraper.py --dry-run --source "Pathao"      # one source only
python scraper.py --dry-run --max-per-source 5     # cap per source
python scraper.py                                  # real run
```

Schedule: GitHub Actions at 06:00 and 18:00 Bangladesh time (00:00 and 12:00
UTC), plus manual trigger from the Actions tab.

## Environment variables

Read from the process environment (GitHub Actions secrets/variables) — no
`.env.local` is needed in CI:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Requirements: Python 3.11+, `requests`, `beautifulsoup4`, `supabase`,
`playwright` with Chromium for `html_js` sources.
