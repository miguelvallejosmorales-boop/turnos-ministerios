-- =========================================================
-- Mi Servicio v1.2 - Permisos de líderes, pastores y admin
-- =========================================================

-- 1) Miembros de ministerio:
--    líder  -> agrega/quita SERVIDORES de su ministerio (no toca líderes)
--    pastor/admin -> agregan servidores y líderes en todos
drop policy if exists lider_gestiona on turnos.miembros_ministerio;
drop policy if exists gestiona_miembros on turnos.miembros_ministerio;

create policy gestiona_miembros on turnos.miembros_ministerio
  for all to authenticated
  using      (turnos.es_pastor() or (turnos.es_lider(ministerio_id) and not es_lider))
  with check (turnos.es_pastor() or (turnos.es_lider(ministerio_id) and not es_lider));

-- 2) Roles: pastor y admin asignan pastores; solo admin asigna/modifica administradores
create or replace function turnos.cambiar_rol(
  p_perfil uuid, p_rol turnos.rol_usuario, p_activo boolean default true)
returns void language plpgsql security definer set search_path = '' as $$
declare v_actual turnos.rol_usuario;
begin
  if not turnos.es_pastor() then
    raise exception 'Solo un pastor o administrador puede cambiar roles';
  end if;

  select rol into v_actual from turnos.perfiles where id = p_perfil;
  if not found then raise exception 'Usuario no encontrado'; end if;

  if not turnos.es_admin() and (p_rol = 'admin' or v_actual = 'admin') then
    raise exception 'Solo un administrador puede asignar o modificar administradores';
  end if;

  if p_perfil = turnos.usuario_actual() and (p_rol <> v_actual or not p_activo) then
    raise exception 'No puedes cambiar tu propio rol ni desactivar tu cuenta';
  end if;

  update turnos.perfiles set rol = p_rol, activo = p_activo where id = p_perfil;
end $$;

grant execute on function turnos.cambiar_rol(uuid, turnos.rol_usuario, boolean) to authenticated;

-- Verificación
select policyname, cmd from pg_policies
where schemaname = 'turnos' and tablename = 'miembros_ministerio' order by policyname;
