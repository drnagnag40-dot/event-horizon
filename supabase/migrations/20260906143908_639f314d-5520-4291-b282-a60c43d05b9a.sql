CREATE OR REPLACE FUNCTION public.set_discovery_cron_active(_active boolean)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, cron, extensions
AS $$
DECLARE
  jid bigint;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Admins only';
  END IF;

  SELECT jobid INTO jid FROM cron.job WHERE jobname = 'eventadent-auto-discover';
  IF jid IS NULL THEN
    RAISE EXCEPTION 'Discovery cron job not found';
  END IF;

  PERFORM cron.alter_job(job_id := jid, active := _active);
  RETURN _active;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_discovery_cron_status()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, cron, extensions
AS $$
DECLARE
  rec record;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Admins only';
  END IF;

  SELECT jobname, schedule, active INTO rec
  FROM cron.job WHERE jobname = 'eventadent-auto-discover';

  IF rec IS NULL THEN
    RETURN jsonb_build_object('exists', false);
  END IF;

  RETURN jsonb_build_object('exists', true, 'schedule', rec.schedule, 'active', rec.active);
END;
$$;

REVOKE ALL ON FUNCTION public.set_discovery_cron_active(boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_discovery_cron_status() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_discovery_cron_active(boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_discovery_cron_status() TO authenticated;