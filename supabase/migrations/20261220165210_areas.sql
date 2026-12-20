create table public.areas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(btrim(nombre)) between 1 and 150 and nombre = btrim(nombre)),
  codigo text not null check (char_length(btrim(codigo)) between 1 and 50 and codigo = btrim(codigo)),
  numero integer not null check (numero > 0),
  estado text not null default 'activa' check (estado in ('activa', 'bloqueada', 'archivada')),
  distrital_id uuid not null references public.distritales(id) on delete restrict,
  created_at timestamptz not null default now()
);

create unique index areas_codigo_unique on public.areas (lower(codigo));
create unique index areas_numero_unique on public.areas (numero);
create index areas_distrital_id_idx on public.areas (distrital_id);

alter table public.areas enable row level security;
revoke all on public.areas from public, anon, authenticated;
grant select on public.areas to authenticated;
grant insert (nombre, codigo, numero, estado, distrital_id) on public.areas to authenticated;
grant update (nombre, codigo, numero, estado, distrital_id) on public.areas to authenticated;

create policy "Administradores consultan áreas" on public.areas
for select to authenticated using ((select bibliored_private.is_admin()));
create policy "Administradores crean áreas" on public.areas
for insert to authenticated with check ((select bibliored_private.is_admin()));
create policy "Administradores modifican áreas" on public.areas
for update to authenticated using ((select bibliored_private.is_admin()))
with check ((select bibliored_private.is_admin()));

create function bibliored_private.validar_distrital_area()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and new.distrital_id is not distinct from old.distrital_id then
    return new;
  end if;

  perform 1 from public.distritales
  where id = new.distrital_id and estado = 'activa'
  for share;
  if not found then
    raise exception 'La distrital debe existir y estar activa para asignar un área' using errcode = '23514';
  end if;
  return new;
end;
$$;
revoke all on function bibliored_private.validar_distrital_area() from public, anon, authenticated;

create trigger areas_validar_distrital
before insert or update of distrital_id on public.areas
for each row execute function bibliored_private.validar_distrital_area();