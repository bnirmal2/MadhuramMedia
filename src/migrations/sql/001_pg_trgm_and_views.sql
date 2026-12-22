-- Madhuram Media: PostgreSQL extensions, trigram search indexes, and 7-day most-read tracking.
-- Run via Supabase SQL Editor or psql using DATABASE_DIRECT_URI (port 5432) after initial schema creation.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- Localized headline/subheadline trigram GIN indexes (Tamil + English)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'articles_locales'
  ) THEN
    EXECUTE 'CREATE INDEX IF NOT EXISTS idx_articles_locales_headline_trgm ON articles_locales USING gin (headline gin_trgm_ops)';
    EXECUTE 'CREATE INDEX IF NOT EXISTS idx_articles_locales_subheadline_trgm ON articles_locales USING gin (subheadline gin_trgm_ops)';
  END IF;

  IF EXISTS (
    SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'articles'
  ) THEN
    EXECUTE 'CREATE INDEX IF NOT EXISTS idx_articles_search_text_trgm ON articles USING gin (search_text gin_trgm_ops)';
    EXECUTE 'CREATE INDEX IF NOT EXISTS idx_articles_status_published_at ON articles (workflow_status, published_at DESC)';
  END IF;
END $$;

-- Daily per-article read counter for accurate "Most Read (last 7 days)"
CREATE TABLE IF NOT EXISTS article_views_daily (
  article_id INTEGER NOT NULL,
  view_date DATE NOT NULL,
  views INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (article_id, view_date)
);

CREATE INDEX IF NOT EXISTS idx_article_views_daily_date
  ON article_views_daily (view_date DESC);

-- Helper upsert function for atomic counter increments
CREATE OR REPLACE FUNCTION increment_article_view(p_article_id INTEGER, p_view_date DATE)
RETURNS VOID AS $$
BEGIN
  INSERT INTO article_views_daily (article_id, view_date, views)
  VALUES (p_article_id, p_view_date, 1)
  ON CONFLICT (article_id, view_date)
  DO UPDATE SET views = article_views_daily.views + 1;
END;
$$ LANGUAGE plpgsql;
