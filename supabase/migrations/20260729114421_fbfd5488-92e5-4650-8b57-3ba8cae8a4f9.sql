ALTER TABLE public.automation_settings
  ADD COLUMN IF NOT EXISTS discovery_hour integer NOT NULL DEFAULT 9,
  ADD COLUMN IF NOT EXISTS discovery_minute integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discovery_timezone text NOT NULL DEFAULT 'UTC';

CREATE OR REPLACE FUNCTION public.set_discovery_schedule(_hour integer, _minute integer, _tz text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, cron, extensions
AS $$
DECLARE
  utc_ts timestamptz;
  utc_hour int;
  utc_min int;
  cmd text;
  sched text;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Admins only';
  END IF;
  IF _hour < 0 OR _hour > 23 OR _minute < 0 OR _minute > 59 THEN
    RAISE EXCEPTION 'Invalid time';
  END IF;

  BEGIN
    utc_ts := (current_date + make_time(_hour, _minute, 0)) AT TIME ZONE _tz;
  EXCEPTION WHEN OTHERS THEN
    RAISE EXCEPTION 'Invalid timezone: %', _tz;
  END;

  utc_hour := EXTRACT(hour FROM utc_ts AT TIME ZONE 'UTC')::int;
  utc_min  := EXTRACT(minute FROM utc_ts AT TIME ZONE 'UTC')::int;
  sched := utc_min || ' ' || utc_hour || ' * * *';

  SELECT command INTO cmd FROM cron.job WHERE jobname = 'eventadent-auto-discover';
  IF cmd IS NULL THEN
    RAISE EXCEPTION 'Discovery cron job not found';
  END IF;

  PERFORM cron.schedule('eventadent-auto-discover', sched, cmd);

  UPDATE public.automation_settings
    SET discovery_hour = _hour, discovery_minute = _minute, discovery_timezone = _tz, updated_at = now()
  WHERE id = 1;

  RETURN sched;
END;
$$;

REVOKE ALL ON FUNCTION public.set_discovery_schedule(integer, integer, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_discovery_schedule(integer, integer, text) TO authenticated;