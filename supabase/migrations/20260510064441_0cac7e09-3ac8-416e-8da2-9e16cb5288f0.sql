-- Extensions for scheduling and HTTP from cron
create extension if not exists pg_cron with schema public;
create extension if not exists pg_net with schema public;

-- Discovered events (AI-found)
create table public.discovered_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  start_date date,
  end_date date,
  city text,
  country text,
  location text,
  category text,
  image_url text,
  registration_url text,
  source_url text,
  status text not null default 'published', -- published | queued | rejected
  confidence numeric,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.discovered_events (status);
create index on public.discovered_events (start_date);
create unique index discovered_events_dedupe_idx
  on public.discovered_events (lower(title), coalesce(start_date, '1900-01-01'::date));

-- Discovered jobs (AI-found)
create table public.discovered_jobs (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  company text,
  city text,
  country text,
  location text,
  job_type text,
  category text,
  description text,
  apply_url text,
  source_url text,
  status text not null default 'published',
  confidence numeric,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.discovered_jobs (status);
create unique index discovered_jobs_dedupe_idx
  on public.discovered_jobs (lower(title), lower(coalesce(company, '')));

-- Automation run log
create table public.automation_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running', -- running | success | error
  trigger text not null default 'cron',   -- cron | manual
  events_found int default 0,
  jobs_found int default 0,
  events_published int default 0,
  jobs_published int default 0,
  events_queued int default 0,
  jobs_queued int default 0,
  error text,
  log jsonb,
  created_at timestamptz not null default now()
);
create index on public.automation_runs (started_at desc);

-- Automation settings (single row enforced by unique singleton)
create table public.automation_settings (
  id int primary key default 1,
  enabled boolean not null default true,
  moderation_required boolean not null default false,
  max_per_run int not null default 17,
  sources jsonb not null default '[
    "https://www.ada.org/events",
    "https://www.fdiworlddental.org/events",
    "https://www.dentistryiq.com/events",
    "https://www.dental-tribune.com/events",
    "https://www.indeed.com/q-dentist-jobs.html",
    "https://www.linkedin.com/jobs/dental-jobs"
  ]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint singleton check (id = 1)
);
insert into public.automation_settings (id) values (1) on conflict do nothing;

-- Updated-at trigger
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create trigger trg_de_upd before update on public.discovered_events
  for each row execute function public.set_updated_at();
create trigger trg_dj_upd before update on public.discovered_jobs
  for each row execute function public.set_updated_at();
create trigger trg_as_upd before update on public.automation_settings
  for each row execute function public.set_updated_at();

-- RLS: public read of published items; backend (service role) handles writes
alter table public.discovered_events enable row level security;
alter table public.discovered_jobs enable row level security;
alter table public.automation_runs enable row level security;
alter table public.automation_settings enable row level security;

create policy "Public can read published events"
  on public.discovered_events for select
  using (status = 'published');

create policy "Public can read published jobs"
  on public.discovered_jobs for select
  using (status = 'published');

create policy "Public can read automation settings"
  on public.automation_settings for select
  using (true);

create policy "Public can read automation runs"
  on public.automation_runs for select
  using (true);
