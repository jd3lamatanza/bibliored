create table public.regiones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 150 and nombre = btrim(nombre)),
  codigo text not null check (char_length(btrim(codigo)) between 1 and 50 and codigo = btrim(codigo)),
  numero integer not null check (numero > 0),
  email text not null check (char_length(email) <= 254 and email = btrim(email) and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  estado text not null default 'activa' check (estado in ('activa', 'bloqueada', 'archivada')),
  created_at timestamptz not null default now()
);

create unique index regiones_codigo_unique on public.regiones (lower(codigo));
create unique index regiones_numero_unique on public.regiones (numero);
create unique index regiones_email_unique on public.regiones (lower(email));

alter table public.regiones enable row level security;
revoke all on public.regiones from public, anon, authenticated;
grant select on public.regiones to authenticated;
grant insert (nombre, codigo, numero, email, estado) on public.regiones to authenticated;
grant update (nombre, codigo, numero, email, estado) on public.regiones to authenticated;

create policy "Administradores consultan regiones" on public.regiones
for select to authenticated using ((select bibliored_private.is_admin()));
create policy "Administradores crean regiones" on public.regiones
for insert to authenticated with check ((select bibliored_private.is_admin()));
create policy "Administradores modifican regiones" on public.regiones
for update to authenticated using ((select bibliored_private.is_admin()))
with check ((select bibliored_private.is_admin()));

alter table public.distritales
  add column region_id uuid not null references public.regiones(id) on delete restrict;
create index distritales_region_id_idx on public.distritales (region_id);
grant insert (region_id) on public.distritales to authenticated;
grant update (region_id) on public.distritales to authenticated;

create function bibliored_private.validar_region_distrital()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.region_id is not distinct from old.region_id then
    return new;
  end if;

  perform 1 from public.regiones
  where id = new.region_id and estado = 'activa'
  for share;
  if not found then
    raise exception 'La región debe existir y estar activa para asignar una distrital' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function bibliored_private.validar_region_distrital() from public, anon, authenticated;

create trigger distritales_validar_region
before insert or update of region_id on public.distritales
for each row execute function bibliored_private.validar_region_distrital();