ALTER TABLE public.discovered_events ADD COLUMN IF NOT EXISTS dedup_key text;
ALTER TABLE public.discovered_jobs ADD COLUMN IF NOT EXISTS dedup_key text;

-- Backfill dedup_key
UPDATE public.discovered_events
SET dedup_key = lower(regexp_replace(coalesce(title,'') || '|' || coalesce(city, location, country, ''), '[^a-z0-9]+', '', 'gi'))
WHERE dedup_key IS NULL;

UPDATE public.discovered_jobs
SET dedup_key = lower(regexp_replace(coalesce(title,'') || '|' || coalesce(company,'') || '|' || coalesce(city, location, country, ''), '[^a-z0-9]+', '', 'gi'))
WHERE dedup_key IS NULL;

-- Delete duplicates, keep oldest
DELETE FROM public.discovered_events a
USING public.discovered_events b
WHERE a.dedup_key = b.dedup_key
  AND a.dedup_key IS NOT NULL
  AND a.created_at > b.created_at;

DELETE FROM public.discovered_jobs a
USING public.discovered_jobs b
WHERE a.dedup_key = b.dedup_key
  AND a.dedup_key IS NOT NULL
  AND a.created_at > b.created_at;

DELETE FROM public.discovered_events a
USING public.discovered_events b
WHERE a.source_url = b.source_url
  AND a.source_url IS NOT NULL
  AND a.created_at > b.created_at;

DELETE FROM public.discovered_jobs a
USING public.discovered_jobs b
WHERE a.source_url = b.source_url
  AND a.source_url IS NOT NULL
  AND a.created_at > b.created_at;

-- Unique partial indexes
CREATE UNIQUE INDEX IF NOT EXISTS discovered_events_dedup_key_uniq
  ON public.discovered_events (dedup_key) WHERE dedup_key IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS discovered_jobs_dedup_key_uniq
  ON public.discovered_jobs (dedup_key) WHERE dedup_key IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS discovered_events_source_url_uniq
  ON public.discovered_events (source_url) WHERE source_url IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS discovered_jobs_source_url_uniq
  ON public.discovered_jobs (source_url) WHERE source_url IS NOT NULL;