begin;

select set_config('test.admin_id', user_id::text, true)
from bibliored_private.bibliored_profiles where role = 'admin' limit 1;

do $$
begin
  if nullif(current_setting('test.admin_id', true), '') is null then raise exception 'Se requiere una cuenta admin'; end if;
  if has_table_privilege('anon', 'public.regiones', 'select,insert,update,delete')
     or has_table_privilege('authenticated', 'public.regiones', 'delete')
     or has_column_privilege('authenticated', 'public.regiones', 'id', 'update')
     or has_column_privilege('authenticated', 'public.regiones', 'created_at', 'update') then
    raise exception 'Privilegios excesivos en regiones';
  end if;
end $$;

set local role authenticated;
select set_config('request.jwt.claim.sub', current_setting('test.admin_id'), true);

do $$
declare
  region_a uuid;
  region_b uuid;
  distrito uuid;
begin
  insert into public.regiones (nombre, codigo, numero, email)
  values ('Región temporal A', 'test-region-' || gen_random_uuid(), 2147483647, gen_random_uuid() || '@example.invalid')
  returning id into region_a;
  insert into public.regiones (nombre, codigo, numero, email)
  values ('Región temporal B', 'test-region-' || gen_random_uuid(), 2147483646, gen_random_uuid() || '@example.invalid')
  returning id into region_b;
  begin
    insert into public.regiones (nombre, codigo, numero, email)
    select nombre, upper(codigo), numero - 2, gen_random_uuid() || '@example.invalid' from public.regiones where id = region_a;
    raise exception 'Código de región duplicado permitido';
  exception when unique_violation then null;
  end;
  begin
    insert into public.regiones (nombre, codigo, numero, email)
    select nombre, gen_random_uuid()::text, numero, gen_random_uuid() || '@example.invalid' from public.regiones where id = region_a;
    raise exception 'Número de región duplicado permitido';
  exception when unique_violation then null;
  end;
  begin
    insert into public.regiones (nombre, codigo, numero, email)
    select nombre, gen_random_uuid()::text, numero - 2, upper(email) from public.regiones where id = region_a;
    raise exception 'Correo de región duplicado permitido';
  exception when unique_violation then null;
  end;
  begin
    insert into public.distritales (nombre, codigo, numero, email)
    values ('Sin región', gen_random_uuid()::text, 2147483647, gen_random_uuid() || '@example.invalid');
    raise exception 'Se permitió distrital sin región';
  exception when not_null_violation or check_violation then null;
  end;
  insert into public.distritales (nombre, codigo, numero, email, region_id)
  values ('Distrital temporal', gen_random_uuid()::text, 2147483647, gen_random_uuid() || '@example.invalid', region_a)
  returning id into distrito;
  update public.regiones set estado = 'bloqueada' where id = region_a;
  update public.distritales set nombre = 'Distrital editada' where id = distrito;
  if (select region_id from public.distritales where id = distrito) <> region_a then
    raise exception 'Se perdió la relación existente';
  end if;
  begin
    insert into public.distritales (nombre, codigo, numero, email, region_id)
    values ('Bloqueada', gen_random_uuid()::text, 2147483646, gen_random_uuid() || '@example.invalid', region_a);
    raise exception 'Se asignó a una región bloqueada';
  exception when check_violation then null;
  end;
  update public.regiones set estado = 'archivada' where id = region_a;
  update public.distritales set region_id = region_b where id = distrito;
  begin
    update public.distritales set region_id = region_a where id = distrito;
    raise exception 'Se asignó a una región archivada';
  exception when check_violation then null;
  end;
  update public.regiones set estado = 'activa' where id = region_a;
  update public.distritales set region_id = region_a where id = distrito;
end $$;

select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
do $$
begin
  if exists (select 1 from public.regiones) then raise exception 'No-admin puede leer regiones'; end if;
  update public.regiones set estado = 'bloqueada';
  if found then raise exception 'No-admin puede modificar regiones'; end if;
  begin
    insert into public.regiones (nombre, codigo, numero, email)
    values ('No autorizada', gen_random_uuid()::text, 2147483645, gen_random_uuid() || '@example.invalid');
    raise exception 'No-admin puede crear regiones';
  exception when insufficient_privilege then null;
  end;
end $$;

rollback;
