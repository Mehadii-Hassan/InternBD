# InternBD Deploy Guide

This document describes how to deploy InternBD to Vercel.

## Prerequisites
1. Supabase project with schema applied
2. Vercel account
3. GitHub account connected to Vercel

## Environment Variables (add in Vercel project settings AND local .env.local/.env.example)

### Vercel public client (required, go in vercel.json env)
| Variable | Description | Example | Location |
|----------|-------------|---------|
| NEXT_PUBLIC_SUPABASE_URL | Supabase project URL | https://xxx.supabase.co | Vercel secret (`NEXT_PUBLIC_SUPABASE_URL`) |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | Anon key | sb_publishable_... | Vercel secret (`NEXT_PUBLIC_SUPABASE_ANON_KEY`) |
| SUPABASE_SERVICE_ROLE_KEY | Service role key | sb_secret_... | Vercel secret (`SUPABASE_SERVICE_ROLE_KEY`) |
| NEXT_PUBLIC_SITE_URL | Site URL (optional) | https://internbd.com | local `.env.local` |
| NEXT_RUNTIME | Node runtime (local validation) | nodejs | local only |

### Admin
| Variable | Description | Example | Location |
|----------|-------------|---------|
| ADMIN_PASSWORD | Admin dashboard password | secure 12+ char | local `.env.local`, `.env.example`, GH secret (`ADMIN_PASSWORD`) |

### App
| Variable | Description | Example | Location |
|----------|-------------|---------|
| NEXT_PUBLIC_APP_URL | App base URL | http://localhost:3000 | local `.env.local` |
| SHOW_SAMPLE_DATA | Hide invented sample companies | false | local `.env.local` |
| BKASH_NUMBER | bKash payment number (placeholder) | 01XXXXXXXXX | local `.env.local` |
| NAGAD_NUMBER | Nagad payment number (placeholder) | 01XXXXXXXXX | local `.env.local` |
| RESEND_API_KEY | Resend email notifications | (leave empty) | local `.env.local` |
| FEATURED_BOOST_PRICE | Featured post boost price BDT | 500 | local `.env.local` |
| NEXT_PUBLIC_ADSENSE_ENABLED | AdSense enabled | false | local `.env.local` |
| NEXT_PUBLIC_ADSENSE_CLIENT_ID | AdSense publisher ID | ca-pub-... | local `.env.local` |
| SPONSOR_BANNER_URL | Sponsor banner listing URL (optional) | (leave empty) | local `.env.local` |
| SPONSOR_BANNER_IMAGE | Sponsor banner image (optional) | (leave empty) | local `.env.local` |

### Scripts
| Variable | Used in | Required/Optional | Source |
|----------|---------|-------------------|--------|
| TEST_BYPASS_TOKEN | middleware.ts, rateLimit.ts, audit.mjs, e2e.mjs, daily-digest.mjs | optional test bypass (never set in production) | local `.env.local` |
| SHOW_SAMPLE_DATA | internships route, filters, actions, check-db.mjs, audit.mjs, daily-digest.mjs | optional | local `.env.local` |
| RESEND_API_KEY | rateLimit.ts, daily-digest.mjs, audit.mjs | optional | local `.env.local` |
| TELEGRAM_BOT_TOKEN | telegram-post.mjs | optional | local `.env.local` |
| TELEGRAM_CHANNEL_ID | telegram-post.mjs | optional | local `.env.local` |
| NEXT_PUBLIC_SUPABASE_URL | daily-digest.mjs, scrape.yml, telegram-post.mjs, env-validation.ts | required | Vercel secret / GH secret |
| NEXT_PUBLIC_SUPABASE_ANON_KEY | daily-digest.mjs, scrape.yml, telegram-post.mjs | required | Vercel secret / GH secret |
| SUPABASE_SERVICE_ROLE_KEY | daily-digest.mjs, scrape.yml, telegram-post.mjs, env-validation.ts | required | Vercel secret / GH secret |
| NEXT_PUBLIC_SITE_URL | daily-digest.mjs, telegram-post.mjs, env-validation.ts | optional | local `.env.local` |

## GitHub Actions workflows (secrets used)
- **daily-digest.yml**: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `NEXT_PUBLIC_SITE_URL`
- **scrape.yml**: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- **telegram-post.yml**: `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHANNEL_ID`, `NEXT_PUBLIC_SITE_URL`

## Local only (`.env.local` / `.env.example`)
All of the above plus: `FEATURED_BOOST_PRICE`, `NEXT_PUBLIC_ADSENSE_ENABLED`, `NEXT_PUBLIC_ADSENSE_CLIENT_ID`, `TEST_BYPASS_TOKEN`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHANNEL_ID`, `RESEND_API_KEY`.

## Post-deploy
After first Vercel deploy: verify site looks fine with real data; confirm sitemap has no sample rows; ensure `SHOW_SAMPLE_DATA=false` hides invented companies; confirm rate-limit bypass is disabled when `NODE_ENV=production` (assert `process.env.NODE_ENV === 'production' && !process.env.TEST_BYPASS_TOKEN`).

## One-Command Verification
Run `.\run-all.ps1` to start dev server, run E2E tests, take screenshots, run audit, and verify DB counts.

## Test Bypass
`TEST_BYPASS_TOKEN` must NOT be set in production. Prove bypass disabled when NODE_ENV is production.
