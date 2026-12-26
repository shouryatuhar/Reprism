alter table public.share_links add column expires_at timestamptz;

drop policy "share links owner" on public.share_links;
create policy "share links owner" on public.share_links
  for all to authenticated
  using (created_by = auth.uid() and exists (
    select 1 from public.reports r where r.id = report_id
  ))
  with check (created_by = auth.uid() and exists (
    select 1 from public.reports r where r.id = report_id
  ));

create policy "attachments update own avatar"
on storage.objects for update to authenticated
using (bucket_id = 'attachments' and name = auth.uid()::text || '/avatar')
with check (bucket_id = 'attachments' and name = auth.uid()::text || '/avatar');

insert into public.profiles (id, display_name)
select id, left(coalesce(raw_user_meta_data->>'display_name', raw_user_meta_data->>'full_name', split_part(email, '@', 1)), 80)
from auth.users
on conflict (id) do nothing;

create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)), 80));
  return new;
end;
$$;

-- Screenshots are staged before this call. All rows become visible together.
create function public.submit_report(report_id uuid, payload jsonb)
returns uuid
language plpgsql security invoker set search_path = ''
as $$
declare
  owner uuid := auth.uid();
  submitted_id uuid;
begin
  if owner is null then raise exception 'Sign in required'; end if;
  insert into public.reports (
    id, author_id, project_id, idempotency_key, title, description, expected,
    actual, severity, page_url, browser_metadata, scenario
  ) values (
    report_id, owner, (payload->>'project_id')::uuid, payload->>'idempotency_key',
    payload->>'title', payload->>'description', payload->>'expected', payload->>'actual',
    payload->>'severity', payload->>'page_url', payload->'browser_metadata', payload->'scenario'
  )
  on conflict (author_id, idempotency_key) do nothing
  returning id into submitted_id;

  if submitted_id is null then
    select id into strict submitted_id from public.reports
    where author_id = owner and idempotency_key = payload->>'idempotency_key';
    return submitted_id;
  end if;

  insert into public.reproduction_steps (report_id, position, action, selector, label, url, timestamp)
  select submitted_id, position, action, selector, label, url, timestamp
  from jsonb_to_recordset(payload->'steps') as step(
    position int, action text, selector text, label text, url text, timestamp timestamptz
  );

  insert into public.console_events (report_id, level, message, timestamp, source)
  select submitted_id, level, message, timestamp, source
  from jsonb_to_recordset(payload->'console_events') as event(
    level text, message text, timestamp timestamptz, source text
  );

  insert into public.network_events (report_id, method, url, status, duration_ms, timestamp, failed)
  select submitted_id, method, url, status, duration_ms, timestamp, failed
  from jsonb_to_recordset(payload->'network_events') as event(
    method text, url text, status int, duration_ms double precision, timestamp timestamptz, failed boolean
  );

  insert into public.attachments (report_id, storage_path, mime_type)
  select submitted_id, storage_path, mime_type
  from jsonb_to_recordset(payload->'attachments') as shot(storage_path text, mime_type text);

  return submitted_id;
end;
$$;

revoke execute on function public.submit_report(uuid, jsonb) from public, anon;
grant execute on function public.submit_report(uuid, jsonb) to authenticated;

-- The browser can associate files only with its own report directory.
drop policy "attachments owner" on public.attachments;
create policy "attachments owner" on public.attachments
  for all to authenticated
  using (exists (select 1 from public.reports r where r.id = report_id))
  with check (
    exists (select 1 from public.reports r where r.id = report_id)
    and split_part(storage_path, '/', 1) = auth.uid()::text
    and split_part(storage_path, '/', 2) = report_id::text
    and split_part(storage_path, '/', 3) <> ''
  );

create function public.replace_report_steps(target_id uuid, patch jsonb, steps jsonb)
returns boolean
language plpgsql security invoker set search_path = ''
as $$
begin
  update public.reports set
    title = coalesce(patch->>'title', title),
    description = coalesce(patch->>'description', description),
    expected = coalesce(patch->>'expected', expected),
    actual = coalesce(patch->>'actual', actual),
    severity = coalesce(patch->>'severity', severity),
    status = coalesce(patch->>'status', status)
  where id = target_id;
  if not found then return false; end if;

  if steps is not null and jsonb_typeof(steps) = 'array' then
    delete from public.reproduction_steps where report_id = target_id;
    insert into public.reproduction_steps (report_id, position, action, selector, label, url, timestamp)
    select target_id, position, action, selector, label, url, timestamp
    from jsonb_to_recordset(steps) as step(
      position int, action text, selector text, label text, url text, timestamp timestamptz
    );
  end if;
  return true;
end;
$$;

revoke execute on function public.replace_report_steps(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.replace_report_steps(uuid, jsonb, jsonb) to authenticated;

update storage.buckets
set public = false, file_size_limit = 1500000,
  allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp']
where id = 'attachments';

update public.verification_runs set status = 'failed', finished_at = now()
where status = 'running';

create unique index one_active_verification_per_report
on public.verification_runs (report_id) where status = 'running';

create function public.finish_verification(run_id uuid, outcome jsonb)
returns boolean
language plpgsql security invoker set search_path = ''
as $$
declare
  target_id uuid;
begin
  update public.verification_runs
  set status = outcome->>'status', result = outcome, finished_at = now()
  where id = run_id and status = 'running'
  returning report_id into target_id;
  if not found then return false; end if;

  if outcome->>'status' = 'passed' then
    update public.reports set status = 'verified'
    where id = target_id and status <> 'closed';
  end if;
  return true;
end;
$$;

revoke execute on function public.finish_verification(uuid, jsonb) from public, anon;
grant execute on function public.finish_verification(uuid, jsonb) to authenticated;

-- Hosted projects can disable PostgREST's implicit grants.
grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on
  public.profiles, public.projects, public.reports, public.reproduction_steps,
  public.console_events, public.network_events, public.attachments,
  public.share_links, public.verification_runs
to authenticated, service_role;
