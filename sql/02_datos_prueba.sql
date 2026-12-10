-- Datos de prueba: reemplaza TU_CORREO@dominio.com (aparece 3 veces)

-- Funciones por ministerio
insert into turnos.funciones (ministerio_id, nombre)
select m.id, f.nombre
from turnos.ministerios m
cross join lateral unnest(case m.nombre
  when 'Media'          then array['Proyección', 'Cámara', 'Sonido']
  when 'Redes Sociales' then array['Fotografía', 'Historias']
  when 'Alabanza'       then array['Voz', 'Teclado', 'Guitarra', 'Batería']
  else                       array['Sala cuna', 'Primarios'] end) as f(nombre)
on conflict do nothing;

-- Te deja como líder de Media
insert into turnos.miembros_ministerio (perfil_id, ministerio_id, es_lider)
select p.id, m.id, true
from turnos.perfiles p, turnos.ministerios m
where p.email = 'TU_CORREO@dominio.com' and m.nombre = 'Media'
on conflict do nothing;

-- Culto del próximo domingo con un turno para ti
with s as (
  insert into turnos.servicios (titulo, fecha, hora_inicio, hora_fin, creado_por)
  select 'Culto dominical',
         current_date + ((7 - extract(isodow from current_date)::int) % 7),
         '11:00', '13:00', p.id
  from turnos.perfiles p where p.email = 'TU_CORREO@dominio.com'
  returning id
)
insert into turnos.asignaciones (servicio_id, ministerio_id, funcion_id, perfil_id, hora_llegada)
select s.id, m.id, f.id, p.id, '10:15'
from s
cross join turnos.ministerios m
join turnos.funciones f on f.ministerio_id = m.id and f.nombre = 'Proyección'
cross join turnos.perfiles p
where m.nombre = 'Media' and p.email = 'TU_CORREO@dominio.com';

-- Verificación
select s.fecha, s.titulo, f.nombre as rol, a.hora_llegada, a.estado
from turnos.asignaciones a
join turnos.servicios s on s.id = a.servicio_id
left join turnos.funciones f on f.id = a.funcion_id;
