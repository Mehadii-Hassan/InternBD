# InternBD Deploy Guide

This document describes how to deploy InternBD to Vercel.

## Prerequisites

1. A Supabase project with the database schema applied
2. A Vercel account
3. A GitHub account connected to Vercel

## Environment Variables

Add the following environment variables in your Vercel project settings:
| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | `https://xxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | `sb_publishable_...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | `sb_secret_...` |
| `ADMIN_PASSWORD` | Admin dashboard password | `your-secure-password` |

## Vercel Configuration

- **vercel.json** (minimal): only `{"$schema": "https://openapi.vercel.sh/vercel.json", "framework": "nextjs"}` — no services.
- **.vercelignore**: `scraper/`, `screenshots/`, `reports/`, `tests/`, `logs/`.

## Deployment Steps

1. Push code to GitHub
2. Connect GitHub repo to Vercel
3. Import: framework Next.js, build `npm run build`, dev `npm run dev`, install `npm install`
4. Add env vars listed above
5. Deploy

## Supabase Setup

1. Create a Supabase project at supabase.com
2. Run `supabase/schema.sql` in SQL Editor
3. Run `supabase/migration_votes.sql` in SQL Editor
4. Run `supabase/pending.sql` in SQL Editor
5. Seed sample data if desired (`SHOW_SAMPLE_DATA=true`)

## GitHub Actions

Scraper runs via GitHub Actions at 00:00 UTC. Secrets needed:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

## Post-Deploy

After first deploy: verify site looks fine with real data; check sitemap has no sample rows; confirm `SHOW_SAMPLE_DATA=false` hides invented companies.

## One-Command Verification

Run `.\run-all.ps1` to start dev server, run E2E tests, take screenshots, run audit, and verify DB counts.

## Test Bypass

`TEST_BYPASS_TOKEN` must NOT be set in production. Prove bypass is disabled when `NODE_ENV=production`: assert `process.env.NODE_ENV === 'production' && !process.env.TEST_BYPASS_TOKEN`.
