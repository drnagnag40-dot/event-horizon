
-- Extensions for scheduling
CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

-- Extend automation_settings with knobs for full automation
ALTER TABLE public.automation_settings
  ADD COLUMN IF NOT EXISTS confidence_threshold NUMERIC NOT NULL DEFAULT 0.75,
  ADD COLUMN IF NOT EXISTS blog_automation_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS cleanup_enabled BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS digest_enabled BOOLEAN NOT NULL DEFAULT true;

UPDATE public.automation_settings
  SET moderation_required = false,
      confidence_threshold = 0.75,
      enabled = true
  WHERE id = 1;

-- AI-generated blog posts (drafts + auto-published)
CREATE TABLE IF NOT EXISTS public.generated_blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  excerpt TEXT,
  content_md TEXT NOT NULL,
  cover_image_url TEXT,
  tags TEXT[] DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'published',
  source JSONB DEFAULT '{}'::jsonb,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.generated_blog_posts TO anon, authenticated;
GRANT ALL ON public.generated_blog_posts TO service_role;
ALTER TABLE public.generated_blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published posts" ON public.generated_blog_posts
  FOR SELECT USING (status = 'published');
CREATE POLICY "admins manage posts" ON public.generated_blog_posts
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER generated_blog_posts_set_updated_at
  BEFORE UPDATE ON public.generated_blog_posts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Weekly newsletter digests (content stored; sending optional once email domain is set)
CREATE TABLE IF NOT EXISTS public.newsletter_digests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  subject TEXT NOT NULL,
  content_md TEXT NOT NULL,
  content_html TEXT,
  event_ids JSONB DEFAULT '[]'::jsonb,
  job_ids JSONB DEFAULT '[]'::jsonb,
  status TEXT NOT NULL DEFAULT 'ready',
  sent_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.newsletter_digests TO authenticated;
GRANT ALL ON public.newsletter_digests TO service_role;
ALTER TABLE public.newsletter_digests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read digests" ON public.newsletter_digests
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "admins manage digests" ON public.newsletter_digests
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
