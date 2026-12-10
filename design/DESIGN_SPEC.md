# InternBD Design Spec (redesign)

## Principles
- Restraint: slate neutrals everywhere; ONE brand color used sparingly; no decoration without purpose.
- Brand: deep green-teal `hsl(170 62% 32%)` light / `hsl(170 62% 45%)` dark. Primary buttons, links on hover, focus ring, Featured badge only.
- Amber/red ONLY as text/icon (never fills) for urgency: deadline <7d amber `hsl(36 95% 40%)`, <3d red `hsl(0 72% 45%)`.
- White (light) / slate-950 (dark) page. Hairline borders. No shadows at rest; hover = border-slate-300 + shadow-sm.
- Type: Inter (UI/EN) + Hind Siliguri (Bangla). Weights 400/500/600 ONLY. No 700.
- Motion: 150ms hover, 200ms fade, skeleton-shimmer only. No translate/scale entrances. `prefers-reduced-motion` kills all.
- No purple/blue gradients, no glow, no glassmorphism, no emoji icons, no post photos, no dot-grid.
- Text contrast: muted text never lighter than slate-500 (light: slate-600; dark: slate-400).

## Tokens
### Color (HSL triples used as CSS vars)
| Token | Light | Dark |
|---|---|---|
| background | white `0 0% 100%` #ffffff | slate-950 `222 47% 5%` #020617 |
| foreground | slate-900 `222 47% 11%` #0f172a | slate-100 `214 32% 91%` #f1f5f9 |
| card | white `0 0% 100%` | slate-900 `217 33% 11%` #0f172a |
| card-foreground | slate-900 | slate-100 |
| primary | `170 62% 32%` | `170 62% 45%` |
| primary-hover | `170 62% 25%` | `170 62% 55%` |
| secondary/muted | slate-100 `214 32% 96%` (#f1f5f9-based) | slate-800 `217 33% 17%` #1e293b |
| muted-foreground | slate-600 `215 19% 35%` #475569 | slate-400 `215 20% 65%` #94a3b8 |
| border/input | slate-200 `214 32% 91%` #e2e8f0 | slate-800 `217 33% 17%` #1e293b |
| ring | primary, 2px focus-visible | primary, 2px focus-visible |
| destructive | `0 65% 50%` (text/icon urgency only) | `0 65% 55%` |

Dark note: borders use slate-800 so cards (slate-900) on slate-950 stay separable without shadow.

### Type scale (px / line-height)
12/1.25 (xs), 14/1.35 (sm), 16/1.55 (base, body line-height 1.55), 18/1.5 (lg), 20/1.4 (xl), 24/1.3 (2xl), 32/1.2 (3xl), 44/1.1 (4xl display). Weights 400/500/600. Headings: 600, letter-spacing -0.01em.

### Spacing / layout / radius / shadow / motion
- 4px grid: 4/8/12/16/20/24/32/40/48/64/80/96. Container max 1200px; padding 16 mobile / 24 sm / 32 lg. Section vertical: 64 desktop / 40 mobile.
- Radius: card 12px (`--radius-lg`), button/input 8px (`--radius`).
- Shadow: none at rest. Hover: border-slate-300 (light) / slate-700-ish dark + `shadow-sm` token only.
- Motion: hover 150ms, fade 200ms opacity-only, skeleton shimmer. `prefers-reduced-motion: reduce` sets duration ~0.

## Wireframes (ASCII)
### Home desktop
+------------------------------------------------------------------+
| Logo InternBD        Internships Post Submit      [theme-toggle] |
+------------------------------------------------------------------+
| H1 (44/600)  Find your first internship in Bangladesh            |
| Sub (16 slate-600) Verified listings for students and graduates. |
| [ form action=/internships  input name=q .......... ][Search]    |
| chips: Software Design Marketing Finance HR Data/AI              |
+------------------------------------------------------------------+
| Filters row: [Location][Type][Sort]         128 listings         |
| +-------------+ +-------------+ +-------------+                  |
| | Featured    | |             | |             |  cards 12px r   |
| | Title 18/600| | Title       | | Title       |  border hairl.  |
| | Company sm  | | Company     | | Company     |  no shadow rest |
| | meta muted  | | meta        | | meta <7d am |                  |
| | Looks Real/Fake votes          | |             |                  |
| | Deadline (amber text <7d)      | |             |                  |
| +-------------+ +-------------+ +-------------+                  |
| Pagination [page-2 ...]                                          |
+------------------------------------------------------------------+
| FOOTER (exactly ONE)                                             |
+------------------------------------------------------------------+

### Home mobile
+------------------------------+
| Logo InternBD     [toggle]   |
| H1 32/600                    |
| [form /internships q][Go]    |
| chips scroll-x: [Software].. |
| [Filter btn] 128 listings    |
| +--------------------------+ |
| | Card full width          | |
| | Title / Company / meta   | |
| | votes, deadline          | |
| +--------------------------+ |
| Pagination                   |
| FOOTER                       |
+------------------------------+

### Detail desktop
+---------------------------------------------------------------+
| Back to internships                                           |
| H1 32/600 Title                          [Featured badge]   |
| Company - Location - Type (sm slate-600)                      |
| +---------------------------------------+-------------------+ |
| | Description (16/1.55)                 | SIDEBAR card      | |
| | Requirements                          | Deadline / Stipend| |
| | How to apply                          | [Apply primary]   | |
| | Trust: Looks Real / Looks Fake        | votes             | |
| +---------------------------------------+-------------------+ |
| Related listings                                             |
+---------------------------------------------------------------+
| FOOTER                                                        |
+---------------------------------------------------------------+

### Detail mobile
+------------------------------+
| Back                         |
| H1 24/600                    |
| Company - Location           |
| Description                  |
| +--------------------------+ |
| | Deadline / Apply card    | |
| +--------------------------+ |
| Trust votes                  |
| Related (stacked cards)      |
| FOOTER                       |
+------------------------------+

### Post form
+---------------------------------------------------------------+
| H1 32 Post an internship                                      |
| [Title (8px radius input)]                                    |
| [Company] [Location dropdown]                                 |
| [Type radio/chips] [Deadline date]                            |
| [Description textarea]                                        |
| [Submit for review primary]  (never auto-approved)           |
+---------------------------------------------------------------+
Mobile: single column, inputs full width, 16px padding.

## Component list
Header (logo, nav, theme-toggle), Footer (ONE, no social below), HeroSearchForm (form[action=/internships], input[name=q]), FilterBar + FilterChip, InternshipCard (Featured badge, deadline text/icon urgency, vote buttons), Pagination (page-2, page-N), TrustVote (Looks Real / Looks Fake), Badge (Featured text), Button (primary 8px, ghost), Input (8px, border slate-200), SkeletonCard (shimmer only), PostForm, DetailSidebar, AdminPasswordField.

## E2E compatibility (DO NOT BREAK)
- Keep data-testid: filter-*, filter-chip-*, page-2, theme-toggle, admin-password.
- Hero: form[action="/internships"] with input[name="q"].
- Vote buttons visible text exactly "Looks Real" / "Looks Fake".
- Featured badge visible text exactly "Featured".
- Exactly ONE footer element per page.
- No LinkedIn or Facebook links anywhere.
- Deadline urgency: amber only <7d, red only <3d, text/icon only.
