create schema bibliored_private;
revoke all on schema bibliored_private from public, anon, authenticated;

create table bibliored_private.bibliored_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9][a-z0-9._-]{2,31}$'),
  role text not null check (role in ('admin', 'regional', 'distrital', 'areal', 'escolar'))
);

alter table bibliored_private.bibliored_profiles enable row level security;
revoke all on bibliored_private.bibliored_profiles from public, anon, authenticated;

create table bibliored_private.bibliored_login_attempts (
  bucket text primary key,
  window_started_at timestamptz not null default now(),
  attempts integer not null default 1
);

alter table bibliored_private.bibliored_login_attempts enable row level security;
revoke all on bibliored_private.bibliored_login_attempts from public, anon, authenticated;
create index bibliored_login_attempts_window_idx on bibliored_private.bibliored_login_attempts (window_started_at);

create function public.bibliored_login_lookup(p_username text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
  v_email text;
begin
  if p_username is null or p_username !~ '^[a-z0-9][a-z0-9._-]{2,31}$' then
    return jsonb_build_object('allowed', false);
  end if;

  delete from bibliored_private.bibliored_login_attempts
  where window_started_at < now() - interval '1 day';

  insert into bibliored_private.bibliored_login_attempts as a (bucket)
  values ('global')
  on conflict (bucket) do update
  set attempts = case when a.window_started_at < now() - interval '1 minute' then 1 else a.attempts + 1 end,
      window_started_at = case when a.window_started_at < now() - interval '1 minute' then now() else a.window_started_at end
  returning attempts into v_count;

  if v_count > 300 then
    return jsonb_build_object('allowed', false);
  end if;

  insert into bibliored_private.bibliored_login_attempts as a (bucket)
  values ('user:' || p_username)
  on conflict (bucket) do update
  set attempts = case when a.window_started_at < now() - interval '15 minutes' then 1 else a.attempts + 1 end,
      window_started_at = case when a.window_started_at < now() - interval '15 minutes' then now() else a.window_started_at end
  returning attempts into v_count;

  if v_count > 12 then
    return jsonb_build_object('allowed', false);
  end if;

  select u.email into v_email
  from bibliored_private.bibliored_profiles p
  join auth.users u on u.id = p.user_id
  where p.username = p_username;

  return jsonb_build_object('allowed', true, 'email', v_email);
end;
$$;

revoke all on function public.bibliored_login_lookup(text) from public, anon, authenticated;
grant execute on function public.bibliored_login_lookup(text) to service_role;
