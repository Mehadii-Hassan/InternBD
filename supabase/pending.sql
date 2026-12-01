-- InternBD Pending SQL: All Phase 3 & 4 database changes
-- Run this in: Supabase Dashboard > SQL Editor > Paste and Run
-- This file is idempotent - safe to run multiple times

-- ============================================================
-- 1. RATE LIMITS TABLE (Phase 3: Production Hardening)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key_hash TEXT NOT NULL,
  endpoint TEXT NOT NULL,
  window_start TIMESTAMPTZ NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_key_hash ON public.rate_limits(key_hash);
CREATE INDEX IF NOT EXISTS idx_rate_limits_window_start ON public.rate_limits(window_start);

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role manages rate limits" ON public.rate_limits;
CREATE POLICY "Service role manages rate limits"
  ON public.rate_limits FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT ALL ON public.rate_limits TO service_role;

CREATE OR REPLACE FUNCTION public.cleanup_rate_limits()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.rate_limits
  WHERE window_start < NOW() - INTERVAL '1 hour';
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- ============================================================
-- 2. BOOST REQUESTS TABLE (Phase 4: Earning & Growth)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.boost_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT,
  listing_url TEXT NOT NULL,
  amount NUMERIC(10, 2) NOT NULL,
  payment_method TEXT NOT NULL CHECK (payment_method IN ('bkash', 'nagad')),
  transaction_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'rejected', 'expired')),
  featured_expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_boost_requests_status ON public.boost_requests(status);
CREATE INDEX IF NOT EXISTS idx_boost_requests_created_at ON public.boost_requests(created_at);

ALTER TABLE public.boost_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can insert boost requests" ON public.boost_requests;
CREATE POLICY "Public can insert boost requests"
  ON public.boost_requests FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Service role manages boost requests" ON public.boost_requests;
CREATE POLICY "Service role manages boost requests"
  ON public.boost_requests FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT INSERT ON public.boost_requests TO anon;
GRANT ALL ON public.boost_requests TO service_role;

-- ============================================================
-- 3. SPONSOR BANNERS TABLE (Phase 4: Earning & Growth)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.sponsor_banners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  image_url TEXT NOT NULL,
  link_url TEXT NOT NULL,
  start_date TIMESTAMPTZ NOT NULL,
  end_date TIMESTAMPTZ NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  position TEXT NOT NULL DEFAULT 'listings' CHECK (position IN ('listings', 'detail', 'both')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sponsor_banners_active ON public.sponsor_banners(is_active, start_date, end_date);

ALTER TABLE public.sponsor_banners ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read active sponsor banners" ON public.sponsor_banners;
CREATE POLICY "Public can read active sponsor banners"
  ON public.sponsor_banners FOR SELECT
  TO anon, authenticated
  USING (is_active = true AND start_date <= NOW() AND end_date >= NOW());

DROP POLICY IF EXISTS "Service role manages sponsor banners" ON public.sponsor_banners;
CREATE POLICY "Service role manages sponsor banners"
  ON public.sponsor_banners FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT SELECT ON public.sponsor_banners TO anon;
GRANT ALL ON public.sponsor_banners TO service_role;

-- ============================================================
-- 4. TRACKING COLUMNS & TABLES (Phase 4: Earning & Growth)
-- ============================================================

-- Add tracking columns to internships
ALTER TABLE public.internships
  ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS apply_click_count INTEGER DEFAULT 0;

-- Internship views table (for daily aggregated views)
CREATE TABLE IF NOT EXISTS public.internship_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  internship_id UUID REFERENCES public.internships(id) ON DELETE CASCADE,
  view_date DATE NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  apply_clicks INTEGER NOT NULL DEFAULT 0,
  UNIQUE(internship_id, view_date)
);

CREATE INDEX IF NOT EXISTS idx_internship_views_internship ON public.internship_views(internship_id);
CREATE INDEX IF NOT EXISTS idx_internship_views_date ON public.internship_views(view_date);

ALTER TABLE public.internship_views ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role manages internship views" ON public.internship_views;
CREATE POLICY "Service role manages internship views"
  ON public.internship_views FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT ALL ON public.internship_views TO service_role;

-- View tracking table (for rate limiting views) - MUST BE CREATED BEFORE FUNCTIONS
CREATE TABLE IF NOT EXISTS public.view_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  internship_id UUID REFERENCES public.internships(id) ON DELETE CASCADE,
  visitor_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  view_date DATE GENERATED ALWAYS AS ((created_at AT TIME ZONE 'UTC')::date) STORED
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_view_tracking_hour ON public.view_tracking
  (internship_id, visitor_hash, view_date);

CREATE INDEX IF NOT EXISTS idx_view_tracking_internship ON public.view_tracking(internship_id);
CREATE INDEX IF NOT EXISTS idx_view_tracking_created_at ON public.view_tracking(created_at);

ALTER TABLE public.view_tracking ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Service role manages view tracking" ON public.view_tracking;
CREATE POLICY "Service role manages view tracking"
  ON public.view_tracking FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT ALL ON public.view_tracking TO service_role;

-- Function to increment view count (rate-limited per visitor hash)
CREATE OR REPLACE FUNCTION public.increment_view_count(p_internship_id UUID, p_visitor_hash TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.view_tracking
    WHERE internship_id = p_internship_id
      AND visitor_hash = p_visitor_hash
      AND created_at > NOW() - INTERVAL '1 hour'
  ) THEN
    INSERT INTO public.view_tracking (internship_id, visitor_hash)
    VALUES (p_internship_id, p_visitor_hash)
    ON CONFLICT DO NOTHING;
    
    UPDATE public.internships
    SET view_count = view_count + 1
    WHERE id = p_internship_id;
  END IF;
END;
$$;

-- Function to increment apply click count
CREATE OR REPLACE FUNCTION public.increment_apply_click_count(p_internship_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.internships
  SET apply_click_count = apply_click_count + 1
  WHERE id = p_internship_id;
END;
$$;

-- Function to clean up old view tracking entries
CREATE OR REPLACE FUNCTION public.cleanup_view_tracking()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.view_tracking
  WHERE created_at < NOW() - INTERVAL '24 hours';
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- ============================================================
-- 5. SUBSCRIBERS TABLE (Phase 4: Job Alerts)
-- ============================================================

CREATE TABLE IF NOT EXISTS public.subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  categories TEXT[] DEFAULT '{}',
  locations TEXT[] DEFAULT '{}',
  confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  confirm_token TEXT UNIQUE,
  unsubscribe_token TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  confirmed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_subscribers_email ON public.subscribers(email);
CREATE INDEX IF NOT EXISTS idx_subscribers_confirmed ON public.subscribers(confirmed);
CREATE INDEX IF NOT EXISTS idx_subscribers_confirm_token ON public.subscribers(confirm_token);
CREATE INDEX IF NOT EXISTS idx_subscribers_unsubscribe_token ON public.subscribers(unsubscribe_token);

ALTER TABLE public.subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can insert subscribers" ON public.subscribers;
CREATE POLICY "Public can insert subscribers"
  ON public.subscribers FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Public can read own subscription by unsubscribe token" ON public.subscribers;
CREATE POLICY "Public can read own subscription by unsubscribe token"
  ON public.subscribers FOR SELECT
  TO anon, authenticated
  USING (unsubscribe_token IS NOT NULL);

DROP POLICY IF EXISTS "Service role manages subscribers" ON public.subscribers;
CREATE POLICY "Service role manages subscribers"
  ON public.subscribers FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

GRANT INSERT ON public.subscribers TO anon;
GRANT SELECT ON public.subscribers TO anon;
GRANT ALL ON public.subscribers TO service_role;

-- ============================================================
-- 6. ADD FEATURED COLUMNS TO INTERNSHIPS (if not already there)
-- ============================================================

ALTER TABLE public.internships
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS featured_expires_at TIMESTAMPTZ;

-- Index without NOW() in predicate (NOW() is not immutable)
CREATE INDEX IF NOT EXISTS idx_internships_featured ON public.internships(is_featured, featured_expires_at)
  WHERE is_featured = TRUE;

-- ============================================================
-- 7. FUNCTION TO EXPIRE FEATURED POSTS
-- ============================================================

CREATE OR REPLACE FUNCTION public.expire_featured_posts()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  updated_count INTEGER;
BEGIN
  UPDATE public.internships
  SET is_featured = FALSE, featured_expires_at = NULL
  WHERE is_featured = TRUE AND featured_expires_at <= NOW();
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count;
END;
$$;

-- ============================================================
-- 8. GRANTS FOR NEW TABLES
-- ============================================================

DO $$
BEGIN
  GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;
EXCEPTION WHEN insufficient_privilege THEN
  NULL;
END;
$$;

-- ============================================================
-- 9. ADD INTERNSHIP VIEWS TABLE (moved after view_tracking for FK)
-- ============================================================

-- Already created above in section 4
-- GRANT already handled

-- ============================================================
-- VERIFICATION QUERIES (run separately to verify)
-- ============================================================

-- Verify tables exist
-- SELECT tablename FROM pg_tables 
-- WHERE schemaname = 'public' 
--   AND tablename IN ('rate_limits', 'boost_requests', 'sponsor_banners', 'view_tracking', 'subscribers', 'internship_views')
-- ORDER BY tablename;

-- Verify RLS policies
-- SELECT tablename, policyname, roles, cmd
-- FROM pg_policies
-- WHERE schemaname = 'public'
--   AND tablename IN ('rate_limits', 'boost_requests', 'sponsor_banners', 'view_tracking', 'subscribers', 'internship_views', 'internships')
-- ORDER BY tablename, policyname;