begin;

select set_config('test.admin_id', user_id::text, true)
from bibliored_private.bibliored_profiles where role = 'admin' limit 1;

do $$
begin
  if nullif(current_setting('test.admin_id', true), '') is null then
    raise exception 'Se requiere una cuenta admin para la prueba';
  end if;
  if has_table_privilege('anon', 'public.distritales', 'select,insert,update,delete')
     or has_table_privilege('authenticated', 'public.distritales', 'delete')
     or has_column_privilege('authenticated', 'public.distritales', 'id', 'update')
     or has_column_privilege('authenticated', 'public.distritales', 'created_at', 'update') then
    raise exception 'Privilegios excesivos';
  end if;
end $$;

set local role authenticated;
select set_config('request.jwt.claim.sub', current_setting('test.admin_id'), true);

do $$
declare
  record_id uuid;
  region_id uuid;
begin
  if not public.bibliored_is_admin() then raise exception 'Admin no autorizado'; end if;
  insert into public.regiones (nombre, codigo, numero, email)
  values ('Región temporal', 'test-security-' || gen_random_uuid(), 2147483647, gen_random_uuid() || '@example.invalid')
  returning id into region_id;
  perform set_config('test.region_id', region_id::text, true);
  insert into public.distritales (nombre, codigo, numero, email, region_id)
  values ('Prueba temporal', 'test-security-' || gen_random_uuid(), 2147483647, gen_random_uuid() || '@example.invalid', region_id)
  returning id into record_id;
  update public.distritales set estado = 'bloqueada' where id = record_id;
  if (select estado from public.distritales where id = record_id) <> 'bloqueada' then
    raise exception 'No se pudo bloquear';
  end if;
  update public.distritales set estado = 'archivada' where id = record_id;
  update public.distritales set estado = 'activa' where id = record_id;
  begin
    insert into public.distritales (nombre, codigo, numero, email, region_id)
    select nombre, upper(codigo), numero - 1, gen_random_uuid() || '@example.invalid', current_setting('test.region_id')::uuid
    from public.distritales where id = record_id;
    raise exception 'Código duplicado permitido';
  exception when unique_violation then null;
  end;
  begin
    insert into public.distritales (nombre, codigo, numero, email, region_id)
    select nombre, gen_random_uuid()::text, numero, gen_random_uuid() || '@example.invalid', current_setting('test.region_id')::uuid
    from public.distritales where id = record_id;
    raise exception 'Número duplicado permitido';
  exception when unique_violation then null;
  end;
  begin
    insert into public.distritales (nombre, codigo, numero, email, region_id)
    select nombre, gen_random_uuid()::text, numero - 1, upper(email), current_setting('test.region_id')::uuid
    from public.distritales where id = record_id;
    raise exception 'Correo duplicado permitido';
  exception when unique_violation then null;
  end;
  begin
    insert into public.distritales (nombre, codigo, numero, email, region_id)
    values (' ', 'test', 0, 'incorrecto', region_id);
    raise exception 'Datos inválidos permitidos';
  exception when check_violation then null;
  end;
end $$;

select set_config('request.jwt.claim.sub', gen_random_uuid()::text, true);

do $$
begin
  if public.bibliored_is_admin() then raise exception 'No-admin reconocido como admin'; end if;
  if exists (select 1 from public.distritales) then raise exception 'No-admin puede leer'; end if;
  update public.distritales set estado = 'bloqueada';
  if found then raise exception 'No-admin puede modificar'; end if;
  begin
    insert into public.distritales (nombre, codigo, numero, email, region_id)
    values ('Prueba no autorizada', gen_random_uuid()::text, 2147483646, gen_random_uuid() || '@example.invalid', current_setting('test.region_id')::uuid);
    raise exception 'No-admin puede crear';
  exception when insufficient_privilege or check_violation then null;
  end;
end $$;

rollback;
