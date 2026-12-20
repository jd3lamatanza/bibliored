revoke insert, update on public.distritales from authenticated;
grant insert (nombre, codigo, numero, email, estado) on public.distritales to authenticated;
grant update (nombre, codigo, numero, email, estado) on public.distritales to authenticated;