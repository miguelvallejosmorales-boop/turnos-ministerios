import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import { cambiarRol } from '@/app/gestion-acciones'
import { hoyChile, nombrePersona, ROLES } from '@/lib/formato'
import Avisos from '@/components/Avisos'
import Cabecera from '@/components/Cabecera'

export const dynamic = 'force-dynamic'

export default async function Admin({ searchParams }) {
  const { error, mensaje } = await searchParams
  const sesion = await obtenerSesion()
  if (!sesion.esAdmin) redirect('/')
  const { supabase, user } = sesion
  const hoy = hoyChile()

  const proximas = (estado) =>
    supabase.from('asignaciones')
      .select('id, servicio:servicios!inner(fecha)', { count: 'exact', head: true })
      .gte('servicio.fecha', hoy)
      .eq('estado', estado)

  const [rUsuarios, rServicios, rPend, rCambio, rRech, { data: perfiles }, { data: miembros }] = await Promise.all([
    supabase.from('perfiles').select('id', { count: 'exact', head: true }),
    supabase.from('servicios').select('id', { count: 'exact', head: true }).gte('fecha', hoy),
    proximas('pendiente'),
    proximas('cambio_solicitado'),
    proximas('rechazado'),
    supabase.from('perfiles').select('id, nombre, email, rol, activo').order('nombre'),
    supabase.from('miembros_ministerio').select('perfil_id, es_lider, ministerio:ministerios(nombre)'),
  ])

  const resumen = [
    ['Usuarios registrados', rUsuarios.count],
    ['Servicios programados', rServicios.count],
    ['Turnos pendientes de confirmar', rPend.count],
    ['Cambios solicitados', rCambio.count],
    ['Turnos rechazados', rRech.count],
  ]
  const usuarios = perfiles ?? []

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="admin" />
      <h1>Administración</h1>
      <p className="sub" style={{ marginBottom: 20 }}>Vista completa para revisar y ajustar la app.</p>
      <Avisos error={error} mensaje={mensaje} />

      <h2>Resumen</h2>
      <div className="panel">
        <ul className="lista">
          {resumen.map(([t, n]) => (
            <li key={t}><span>{t}</span><span className="mono">{n ?? 0}</span></li>
          ))}
        </ul>
      </div>

      <h2>Usuarios<span className="contador mono">{usuarios.length}</span></h2>
      <div className="panel">
        <ul className="lista lista-bloque">
          {usuarios.map((p) => {
            const mins = (miembros ?? [])
              .filter((x) => x.perfil_id === p.id)
              .map((x) => `${x.ministerio?.nombre}${x.es_lider ? ' (líder)' : ''}`)
            return (
              <li key={p.id}>
                <div className="fila-sup">
                  <div>
                    <p className="principal">
                      {nombrePersona(p)}
                      {!p.activo && <span className="badge badge-rechazado" style={{ marginLeft: 8 }}>Inactivo</span>}
                    </p>
                    <p className="secundario">{p.email}</p>
                    <p className="secundario">{mins.length ? mins.join(', ') : 'Sin ministerio'}</p>
                  </div>
                  {p.id !== user.id && <Link className="link sub" href={`/?ver=${p.id}`}>Ver como</Link>}
                </div>
                <form action={cambiarRol} className="fila-form">
                  <input type="hidden" name="perfil_id" value={p.id} />
                  <select name="rol" defaultValue={p.rol} aria-label={`Rol de ${nombrePersona(p)}`}>
                    {Object.entries(ROLES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                  </select>
                  <select name="activo" defaultValue={String(p.activo)} aria-label="Estado de la cuenta">
                    <option value="true">Activo</option>
                    <option value="false">Inactivo</option>
                  </select>
                  <button className="btn btn-chico" type="submit">Guardar</button>
                </form>
              </li>
            )
          })}
        </ul>
      </div>

      <h2>Accesos rápidos</h2>
      <div className="panel">
        <ul className="lista">
          <li><Link className="link" href="/calendario">Calendario de todos los ministerios</Link></li>
          <li><Link className="link" href="/ministerios">Ministerios, funciones y miembros</Link></li>
          <li><Link className="link" href="/servicios/nuevo">Crear un servicio</Link></li>
        </ul>
      </div>
    </div>
  )
}
