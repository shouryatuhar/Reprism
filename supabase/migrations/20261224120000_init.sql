-- Reprism schema: profiles, projects, reports, evidence, shares, verification.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  url text,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  idempotency_key text,
  title text not null check (char_length(title) between 1 and 160),
  description text not null default '',
  expected text not null default '',
  actual text not null default '',
  severity text not null default 'medium' check (severity in ('low', 'medium', 'high', 'critical')),
  status text not null default 'open' check (status in ('open', 'in_progress', 'ready_for_verification', 'verified', 'closed')),
  page_url text not null default '',
  browser_metadata jsonb not null default '{}'::jsonb,
  scenario jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (author_id, idempotency_key)
);

create table public.reproduction_steps (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  position integer not null,
  action text not null,
  selector text,
  label text,
  url text,
  timestamp timestamptz not null,
  metadata jsonb,
  unique (report_id, position)
);

create table public.console_events (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  level text not null,
  message text not null,
  timestamp timestamptz not null,
  source text
);

create table public.network_events (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  method text not null,
  url text not null,
  status integer,
  duration_ms double precision,
  timestamp timestamptz not null,
  failed boolean not null default true
);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  storage_path text not null,
  mime_type text not null default 'image/png',
  kind text not null default 'screenshot',
  created_at timestamptz not null default now()
);

create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  token_hash text not null unique,
  created_by uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table public.verification_runs (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'running', 'passed', 'failed', 'unsupported')),
  scenario jsonb,
  result jsonb,
  screenshot_path text,
  started_at timestamptz,
  finished_at timestamptz,
  created_at timestamptz not null default now()
);

create index projects_owner_id_idx on public.projects (owner_id);
create index reports_project_id_idx on public.reports (project_id);
create index reports_author_id_idx on public.reports (author_id);
create index reports_status_idx on public.reports (status);
create index reports_created_at_idx on public.reports (created_at desc);
create index reproduction_steps_report_id_idx on public.reproduction_steps (report_id);
create index console_events_report_id_idx on public.console_events (report_id);
create index network_events_report_id_idx on public.network_events (report_id);
create index attachments_report_id_idx on public.attachments (report_id);
create index share_links_report_id_idx on public.share_links (report_id);
create index verification_runs_report_id_idx on public.verification_runs (report_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();
create trigger projects_updated_at before update on public.projects
for each row execute function public.set_updated_at();
create trigger reports_updated_at before update on public.reports
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.reports enable row level security;
alter table public.reproduction_steps enable row level security;
alter table public.console_events enable row level security;
alter table public.network_events enable row level security;
alter table public.attachments enable row level security;
alter table public.share_links enable row level security;
alter table public.verification_runs enable row level security;

create policy "profiles self" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "projects owner" on public.projects
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "reports owner" on public.reports
  for all using (
    exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  ) with check (
    author_id = auth.uid()
    and exists (select 1 from public.projects p where p.id = project_id and p.owner_id = auth.uid())
  );

create policy "steps owner" on public.reproduction_steps
  for all using (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  );

create policy "console owner" on public.console_events
  for all using (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  );

create policy "network owner" on public.network_events
  for all using (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  );

create policy "attachments owner" on public.attachments
  for all using (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  );

create policy "share links owner" on public.share_links
  for all using (created_by = auth.uid()) with check (created_by = auth.uid());

create policy "verification owner" on public.verification_runs
  for all using (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.reports r
      join public.projects p on p.id = r.project_id
      where r.id = report_id and p.owner_id = auth.uid()
    )
  );

insert into storage.buckets (id, name, public)
values ('attachments', 'attachments', false)
on conflict (id) do nothing;

create policy "attachments read own"
on storage.objects for select
using (
  bucket_id = 'attachments'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "attachments insert own"
on storage.objects for insert
with check (
  bucket_id = 'attachments'
  and auth.uid()::text = (storage.foldername(name))[1]
);

create policy "attachments delete own"
on storage.objects for delete
using (
  bucket_id = 'attachments'
  and auth.uid()::text = (storage.foldername(name))[1]
);
