begin;

select set_config('test.admin_id', user_id::text, true)
from bibliored_private.bibliored_profiles where role = 'admin' limit 1;

do $$
begin
  if nullif(current_setting('test.admin_id', true), '') is null then raise exception 'Se requiere una cuenta admin'; end if;
  if has_table_privilege('anon', 'public.areas', 'select,insert,update,delete')
     or has_table_privilege('authenticated', 'public.areas', 'delete')
     or has_column_privilege('authenticated', 'public.areas', 'id', 'update')
     or has_column_privilege('authenticated', 'public.areas', 'created_at', 'update') then
    raise exception 'Privilegios excesivos en áreas';
  end if;
end $$;

set local role authenticated;
select set_config('request.jwt.claim.sub', current_setting('test.admin_id'), true);

do $$
declare
  region uuid;
  distrito_a uuid;
  distrito_b uuid;
  area_id uuid;
begin
  insert into public.regiones (nombre, codigo, numero, email)
  values ('Región temporal', gen_random_uuid()::text, 2147483647, gen_random_uuid() || '@example.invalid')
  returning id into region;
  insert into public.distritales (nombre, codigo, numero, email, region_id)
  values ('Distrital A', gen_random_uuid()::text, 2147483647, gen_random_uuid() || '@example.invalid', region)
  returning id into distrito_a;
  insert into public.distritales (nombre, codigo, numero, email, region_id)
  values ('Distrital B', gen_random_uuid()::text, 2147483646, gen_random_uuid() || '@example.invalid', region)
  returning id into distrito_b;
  perform set_config('test.distrital_id', distrito_a::text, true);

  begin
    insert into public.areas (nombre, codigo, numero)
    values ('Sin distrital', gen_random_uuid()::text, 2147483647);
    raise exception 'Se permitió área sin distrital';
  exception when not_null_violation or check_violation then null;
  end;
  insert into public.areas (nombre, codigo, numero, distrital_id)
  values ('Área temporal', 'test-area-' || gen_random_uuid(), 2147483647, distrito_a)
  returning id into area_id;
  begin
    insert into public.areas (nombre, codigo, numero, distrital_id)
    values (' ', gen_random_uuid()::text, 0, distrito_a);
    raise exception 'Se permitieron datos inválidos';
  exception when check_violation then null;
  end;
  begin
    insert into public.areas (nombre, codigo, numero, distrital_id)
    values ('Sin distrital existente', gen_random_uuid()::text, 2147483646, gen_random_uuid());
    raise exception 'Se permitió distrital inexistente';
  exception when check_violation or foreign_key_violation then null;
  end;
  begin
    insert into public.areas (nombre, codigo, numero, distrital_id)
    select nombre, upper(codigo), numero - 1, distrito_a from public.areas where id = area_id;
    raise exception 'Código duplicado permitido';
  exception when unique_violation then null;
  end;
  begin
    insert into public.areas (nombre, codigo, numero, distrital_id)
    select nombre, gen_random_uuid()::text, numero, distrito_a from public.areas where id = area_id;
    raise exception 'Número duplicado permitido';
  exception when unique_violation then null;
  end;
  update public.areas set estado = 'bloqueada' where id = area_id;
  update public.areas set estado = 'archivada' where id = area_id;
  update public.areas set estado = 'activa' where id = area_id;
  update public.distritales set estado = 'bloqueada' where id = distrito_a;
  update public.areas set nombre = 'Área editada', distrital_id = distrito_a where id = area_id;
  if not exists (select 1 from public.areas where id = area_id and nombre = 'Área editada'
                 and distrital_id = distrito_a and estado = 'activa') then
    raise exception 'No se conservó el área al bloquear su distrital';
  end if;
  begin
    insert into public.areas (nombre, codigo, numero, distrital_id)
    values ('No permitida', gen_random_uuid()::text, 2147483646, distrito_a);
    raise exception 'Se asignó a una distrital bloqueada';
  exception when check_violation then null;
  end;
  update public.distritales set estado = 'archivada' where id = distrito_a;
  update public.areas set distrital_id = distrito_b where id = area_id;
  begin
    update public.areas set distrital_id = distrito_a where id = area_id;
    raise exception 'Se asignó a una distrital archivada';
  exception when check_violation then null;
  end;
  update public.distritales set estado = 'activa' where id = distrito_a;
  update public.areas set distrital_id = distrito_a where id = area_id;
  if not exists (select 1 from public.areas where id = area_id and distrital_id = distrito_a) then
    raise exception 'No se reasignó el área';
  end if;
end $$;

select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);
do $$
begin
  if exists (select 1 from public.areas) then raise exception 'No-admin puede leer áreas'; end if;
  update public.areas set estado = 'bloqueada';
  if found then raise exception 'No-admin puede modificar áreas'; end if;
  begin
    insert into public.areas (nombre, codigo, numero, distrital_id)
    values ('No autorizada', gen_random_uuid()::text, 2147483645, current_setting('test.distrital_id')::uuid);
    raise exception 'No-admin puede crear áreas';
  exception when insufficient_privilege or check_violation then null;
  end;
end $$;

rollback;
