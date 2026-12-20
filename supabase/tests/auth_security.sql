begin;

delete from bibliored_private.bibliored_login_attempts
where bucket in ('global', 'user:test-security-check');

do $$
declare
  v_result jsonb;
  i integer;
begin
  if has_function_privilege('anon', 'public.bibliored_login_lookup(text)', 'EXECUTE')
    or has_function_privilege('authenticated', 'public.bibliored_login_lookup(text)', 'EXECUTE')
    or not has_function_privilege('service_role', 'public.bibliored_login_lookup(text)', 'EXECUTE') then
    raise exception 'Incorrect login lookup privileges';
  end if;

  for i in 1..12 loop
    v_result := public.bibliored_login_lookup('test-security-check');
    if not (v_result->>'allowed')::boolean or v_result->>'email' is not null then
      raise exception 'Unexpected lookup response on attempt %', i;
    end if;
  end loop;

  v_result := public.bibliored_login_lookup('test-security-check');
  if (v_result->>'allowed')::boolean then
    raise exception 'Login rate limit was not enforced';
  end if;
end;
$$;

rollback;
