ALTER TABLE public.internships
  ADD COLUMN IF NOT EXISTS featured_expires_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0,
  ADD COLUMN IF NOT EXISTS apply_click_count INTEGER DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_internships_featured ON public.internships(is_featured, featured_expires_at) 
  WHERE is_featured = TRUE AND featured_expires_at > NOW();