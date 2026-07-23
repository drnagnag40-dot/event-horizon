
-- Subscribers table (real, DB-backed)
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  first_name TEXT,
  last_name TEXT,
  professional_role TEXT,
  event_interests TEXT[] DEFAULT ARRAY[]::TEXT[],
  geographic_interest TEXT,
  notification_frequency TEXT DEFAULT 'weekly',
  status TEXT NOT NULL DEFAULT 'active', -- active | unsubscribed | bounced
  unsubscribe_token UUID NOT NULL DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.newsletter_subscribers TO authenticated;
GRANT INSERT ON public.newsletter_subscribers TO anon;
GRANT ALL ON public.newsletter_subscribers TO service_role;
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Anyone can subscribe" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe" ON public.newsletter_subscribers
  FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "Admins manage subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admins manage subscribers" ON public.newsletter_subscribers
  FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_newsletter_subscribers_updated
  BEFORE UPDATE ON public.newsletter_subscribers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Alerts inbox for cron failures
CREATE TABLE IF NOT EXISTS public.automation_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL,       -- 'auto-discover' | 'ai-blog-writer' | 'cleanup-expired' | 'newsletter-digest'
  severity TEXT NOT NULL DEFAULT 'error', -- info | warn | error
  message TEXT NOT NULL,
  details JSONB,
  acknowledged BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE, DELETE ON public.automation_alerts TO authenticated;
GRANT ALL ON public.automation_alerts TO service_role;
ALTER TABLE public.automation_alerts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins read alerts" ON public.automation_alerts;
CREATE POLICY "Admins read alerts" ON public.automation_alerts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins update alerts" ON public.automation_alerts;
CREATE POLICY "Admins update alerts" ON public.automation_alerts
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
DROP POLICY IF EXISTS "Admins delete alerts" ON public.automation_alerts;
CREATE POLICY "Admins delete alerts" ON public.automation_alerts
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Public read of published AI-generated blog posts
GRANT SELECT ON public.generated_blog_posts TO anon, authenticated;
DROP POLICY IF EXISTS "Public reads published posts" ON public.generated_blog_posts;
CREATE POLICY "Public reads published posts" ON public.generated_blog_posts
  FOR SELECT TO anon, authenticated USING (status = 'published');

-- Alert config (where to notify admin)
ALTER TABLE public.automation_settings
  ADD COLUMN IF NOT EXISTS alert_email TEXT,
  ADD COLUMN IF NOT EXISTS alerts_enabled BOOLEAN NOT NULL DEFAULT true;
