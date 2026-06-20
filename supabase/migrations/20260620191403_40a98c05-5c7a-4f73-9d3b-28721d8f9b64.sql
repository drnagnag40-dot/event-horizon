
CREATE SCHEMA IF NOT EXISTS extensions;
GRANT USAGE ON SCHEMA extensions TO postgres, service_role;

-- Unschedule cron job that depends on pg_net before dropping
SELECT cron.unschedule('eventadent-auto-discover-every-3-days');

-- Reinstall pg_net in extensions schema
DROP EXTENSION IF EXISTS pg_net;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Recreate cron job using extensions.http_post
SELECT cron.schedule(
  'eventadent-auto-discover-every-3-days',
  '0 9 */3 * *',
  $$
  SELECT extensions.http_post(
    url := 'https://snjjaprtsyfnhkgkxjdq.supabase.co/functions/v1/auto-discover',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNuamphcHJ0c3lmbmhrZ2t4amRxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzgzNjU0NDAsImV4cCI6MjA5Mzk0MTQ0MH0.jGJkeaGk6r6MzaJha-pumrYE3LABNuHW3MGsutNC3XE',
      'x-cron-secret', (SELECT cron_secret FROM public.internal_config WHERE id = 1)
    ),
    body := jsonb_build_object('trigger','cron','time', now())
  );
  $$
);

-- Explicit deny policies on internal_config (table is only accessed via service_role which bypasses RLS)
CREATE POLICY "Deny all access to authenticated"
  ON public.internal_config FOR ALL TO authenticated USING (false) WITH CHECK (false);

CREATE POLICY "Deny all access to anon"
  ON public.internal_config FOR ALL TO anon USING (false) WITH CHECK (false);
