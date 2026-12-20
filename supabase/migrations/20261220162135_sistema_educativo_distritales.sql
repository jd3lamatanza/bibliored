create function bibliored_private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select auth.uid()) is not null and exists (
    select 1 from bibliored_private.bibliored_profiles
    where user_id = (select auth.uid()) and role = 'admin'
  );
$$;

revoke all on function bibliored_private.is_admin() from public, anon, authenticated;
grant usage on schema bibliored_private to authenticated;
grant execute on function bibliored_private.is_admin() to authenticated;

create function public.bibliored_is_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$ select bibliored_private.is_admin(); $$;
revoke all on function public.bibliored_is_admin() from public, anon, authenticated;
grant execute on function public.bibliored_is_admin() to authenticated;

create table public.distritales (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 150 and nombre = btrim(nombre)),
  codigo text not null check (char_length(btrim(codigo)) between 1 and 50 and codigo = btrim(codigo)),
  numero integer not null check (numero > 0),
  email text not null check (char_length(email) <= 254 and email = btrim(email) and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  estado text not null default 'activa' check (estado in ('activa', 'bloqueada', 'archivada')),
  created_at timestamptz not null default now()
);

create unique index distritales_codigo_unique on public.distritales (lower(codigo));
create unique index distritales_numero_unique on public.distritales (numero);
create unique index distritales_email_unique on public.distritales (lower(email));

alter table public.distritales enable row level security;
revoke all on public.distritales from public, anon, authenticated;
grant select, insert, update on public.distritales to authenticated;

create policy "Administradores consultan distritales" on public.distritales
for select to authenticated using ((select bibliored_private.is_admin()));
create policy "Administradores crean distritales" on public.distritales
for insert to authenticated with check ((select bibliored_private.is_admin()));
create policy "Administradores modifican distritales" on public.distritales
for update to authenticated using ((select bibliored_private.is_admin()))
with check ((select bibliored_private.is_admin()));