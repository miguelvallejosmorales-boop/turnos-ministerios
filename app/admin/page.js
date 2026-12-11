import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import { hoyChile } from '@/lib/formato'
import Cabecera from '@/components/Cabecera'

export const dynamic = 'force-dynamic'

export default async function Admin() {
  const sesion = await obtenerSesion()
  if (!sesion.esAdmin) redirect('/')
  const { supabase } = sesion
  const hoy = hoyChile()

  const proximas = (estado) =>
    supabase.from('asignaciones')
      .select('id, servicio:servicios!inner(fecha)', { count: 'exact', head: true })
      .gte('servicio.fecha', hoy)
      .eq('estado', estado)

  const [rUsuarios, rPastores, rServicios, rPend, rCambio, rRech] = await Promise.all([
    supabase.from('perfiles').select('id', { count: 'exact', head: true }),
    supabase.from('perfiles').select('id', { count: 'exact', head: true }).eq('rol', 'pastor'),
    supabase.from('servicios').select('id', { count: 'exact', head: true }).gte('fecha', hoy),
    proximas('pendiente'),
    proximas('cambio_solicitado'),
    proximas('rechazado'),
  ])

  const resumen = [
    ['Personas registradas', rUsuarios.count],
    ['Pastores', rPastores.count],
    ['Servicios programados', rServicios.count],
    ['Pendientes de confirmar', rPend.count],
    ['Cambios solicitados', rCambio.count],
    ['No asisten', rRech.count],
  ]

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="admin" />
      <h1>Administración</h1>
      <p className="sub" style={{ marginBottom: 20 }}>Vista general para revisar la app.</p>

      <h2>Resumen</h2>
      <div className="panel">
        <ul className="lista">
          {resumen.map(([t, n]) => (
            <li key={t}><span>{t}</span><span className="mono">{n ?? 0}</span></li>
          ))}
        </ul>
      </div>

      <h2>Revisar cada sección</h2>
      <div className="panel">
        <ul className="lista">
          <li><Link className="link" href="/personas">Personas: roles y “Ver como”</Link></li>
          <li><Link className="link" href="/calendario">Calendario de todos los ministerios</Link></li>
          <li><Link className="link" href="/ministerios">Ministerios: servidores, líderes y funciones</Link></li>
          <li><Link className="link" href="/servicios/nuevo">Crear un servicio</Link></li>
        </ul>
      </div>
    </div>
  )
}
