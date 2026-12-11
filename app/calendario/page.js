import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import { fechaLarga, hora, hoyChile, sumarDias, nombrePersona, resumenEstados } from '@/lib/formato'
import Badge from '@/components/Badge'
import Avisos from '@/components/Avisos'
import Cabecera from '@/components/Cabecera'

export const dynamic = 'force-dynamic'

export default async function Calendario({ searchParams }) {
  const { error, mensaje } = await searchParams
  const sesion = await obtenerSesion()
  if (!sesion.esLider) redirect('/')
  const { supabase } = sesion

  const hoy = hoyChile()
  const { data: servicios } = await supabase
    .from('servicios')
    .select('id, titulo, fecha, hora_inicio, hora_fin, notas')
    .gte('fecha', hoy)
    .lte('fecha', sumarDias(hoy, 56))
    .order('fecha')
    .order('hora_inicio')

  const lista = servicios ?? []
  const ids = lista.map((s) => s.id)
  let asignaciones = []
  if (ids.length) {
    const { data } = await supabase
      .from('asignaciones')
      .select('id, servicio_id, estado, hora_llegada, perfil:perfiles(nombre, email), ministerio:ministerios(nombre), funcion:funciones(nombre)')
      .in('servicio_id', ids)
    asignaciones = data ?? []
  }

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="calendario" />
      <div className="titulo-fila">
        <div>
          <h1>Calendario</h1>
          <p className="sub">Próximas 8 semanas, todos los ministerios.</p>
        </div>
        <Link className="btn btn-primario btn-enlace" href="/servicios/nuevo">Nuevo servicio</Link>
      </div>
      <Avisos error={error} mensaje={mensaje} />

      {lista.length === 0 && <p className="panel vacio">No hay servicios programados. Crea el primero.</p>}

      {lista.map((s) => {
        const del = asignaciones
          .filter((a) => a.servicio_id === s.id)
          .sort((a, b) => `${a.ministerio?.nombre}${a.funcion?.nombre}`.localeCompare(`${b.ministerio?.nombre}${b.funcion?.nombre}`))
        return (
          <section key={s.id} className="panel" style={{ marginBottom: 16 }}>
            <div className="servicio-cab fila-sup">
              <div>
                <p className="principal"><span className="mono">{fechaLarga(s.fecha)} · {hora(s.hora_inicio)}–{hora(s.hora_fin)}</span></p>
                <p className="sub">{s.titulo}</p>
                <p className="resumen-estados">{resumenEstados(del)}</p>
              </div>
              <Link className="btn btn-chico btn-enlace" href={`/servicio/${s.id}`}>Gestionar</Link>
            </div>
            {del.length > 0 && (
              <ul className="lista">
                {del.map((a) => (
                  <li key={a.id}>
                    <div>
                      <p className="principal">{nombrePersona(a.perfil)}</p>
                      <p className="secundario">
                        {a.ministerio?.nombre}{a.funcion ? ` · ${a.funcion.nombre}` : ''} · llega <span className="mono">{hora(a.hora_llegada)}</span>
                      </p>
                    </div>
                    <Badge estado={a.estado} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )
      })}
    </div>
  )
}
