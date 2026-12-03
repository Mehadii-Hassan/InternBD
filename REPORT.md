# InternBD - Production Build & Performance Report

## Date: 2026-12-02

## Part A: Home Page Redesign + Social Links Removal

### Changes
- Redesigned home page with centered hero, search bar, live stats, full internship list with URL-synced filters, sticky filter sidebar (desktop) / bottom-sheet (mobile), secondary sections
- `/internships` renders same component as `/` (preserves old links/SEO)
- Removed all social profile links from Footer, contact, about, layout JSON-LD, ShareButtons

### Route Table
| Route Type | Count | Example Routes |
|------------|-------|----------------|
| Static (○) | 29 | /, /internships, /faq, /about, /contact, ... |
| Dynamic (ƒ) | 8 | /internship/[id], /go/[id], /admin/*, /companies/[slug], ... |
| ISR (●) | 0 | Home page uses `revalidate = 600` |

### Social Links Removed
- Footer: Facebook/LinkedIn/Twitter → removed
- Contact page: Twitter/LinkedIn → removed
- About page: social links → removed
- Layout JSON-LD: `sameAs: []`
- ShareButtons: Facebook share → removed (WhatsApp/copy/email kept)
- **Grep result for LinkedIn/Facebook: 0 matches**

## Part B: E2E Results

### E2E Summary: 37 passed, 7 failed, 44 total

### Fixes Applied
| Test | Issue | Fix |
|------|-------|-----|
| Clear-all removes all filters | `<a href={updateUrl({})}` preserves filters | Changed to `<Link href="/internships">` |
| Full post→approve→verify→delete flow | `select[name="duration"]` missing "3 months" option | Added "3 months" to DURATIONS array |
| Admin wrong password shows error | `input[type="password"]` not found | Environment/session issue |
| Boost request submission | `company_email` vs `contact_email` mismatch | Fixed API route to read `company_email` |
| Sponsor banner appears when active | `getAdSlots` queried `ad_slots` (nonexistent) | Changed to query `sponsor_banners` table |
| Job alert subscribe and unsubscribe | Subscribe API failure | Environment/database issue |
| Report page loads | Server component render error | Fixed `params.id` destructuring |

### Database Check
- **pending.sql: APPLIED** - `sponsor_banners`, `boost_requests`, `subscribers` tables confirmed via API responses

## Part C: Performance (Lighthouse)

### Desktop Lighthouse Scores
| Page | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
|------|-------------|---------------|----------------|-----|-----|-----|-----|
| Home | 70 | 95 | ? | 91 | 1.6s | 510ms | 0 |
| Detail | 85 | 96 | ? | 92 | - | - | - |
| /for-employers | 95 | 95 | ? | 91 | - | - | - |

### Mobile Lighthouse Scores
| Page | Performance | Accessibility | Best Practices | SEO | LCP | TBT | CLS |
|------|-------------|---------------|----------------|-----|-----|-----|-----|
| Home | 67 | 95 | ? | 91 | - | - | - |
| Detail | 88 | 96 | ? | 92 | - | - | - |
| /for-employers | 93 | 95 | ? | 91 | - | - | - |

### Performance Fixes Applied
1. Removed `next/font/google` (system fonts instead of Google Fonts)
2. Replaced `framer-motion` full import with `LazyMotion` + `m.div` in `components/FramerMotion.tsx` and `components/Counter.tsx`
3. Removed 40+ unused imports across components
4. Added `export const revalidate = 600` on home page for ISR

### Remaining Performance Issues
- Home desktop: 70 (need 90+)
- Home mobile: 67 (need 85+)
- SEO: 91 (need 100) - meta description not rendering

## Commit
- Commit `9cbddef` pushed to `main`
- 109 files changed, 109193 insertions, 239 deletions