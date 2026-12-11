import Link from 'next/link'
import { obtenerSesion } from '@/lib/sesion'
import { hora, hoyChile, nombrePersona } from '@/lib/formato'
import Cabecera from '@/components/Cabecera'
import './mensual.css'

export const dynamic = 'force-dynamic'

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const ESTADO = { confirmado: 'Confirmado', pendiente: 'Pendiente', cambio_solicitado: 'Pide cambio', rechazado: 'No asiste' }

function rangoMes(param) {
  const mes = /^\d{4}-(0[1-9]|1[0-2])$/.test(param ?? '') ? param : hoyChile().slice(0, 7)
  const [y, m] = mes.split('-').map(Number)
  const ultimo = new Date(Date.UTC(y, m, 0)).getUTCDate()
  const fmt = (yy, mm) => `${yy}-${String(mm).padStart(2, '0')}`
  return {
    titulo: `${MESES[m - 1]} ${y}`,
    inicio: `${mes}-01`,
    fin: `${mes}-${String(ultimo).padStart(2, '0')}`,
    anterior: m === 1 ? fmt(y - 1, 12) : fmt(y, m - 1),
    siguiente: m === 12 ? fmt(y + 1, 1) : fmt(y, m + 1),
  }
}

const esDomingo = (iso) => new Date(`${iso}T00:00:00Z`).getUTCDay() === 0

export default async function Mensual({ searchParams }) {
  const { mes } = await searchParams
  const sesion = await obtenerSesion()
  const { supabase, user } = sesion
  const r = rangoMes(mes)

  const { data: servicios, error } = await supabase
    .from('servicios')
    .select('id, titulo, fecha, hora_inicio')
    .gte('fecha', r.inicio)
    .lte('fecha', r.fin)
    .order('fecha')
    .order('hora_inicio')

  const domingos = (servicios ?? []).filter((s) => esDomingo(s.fecha))
  const ids = domingos.map((s) => s.id)

  let asignaciones = []
  if (ids.length) {
    const { data } = await supabase
      .from('asignaciones')
      .select('servicio_id, perfil_id, estado, ministerio_id, funcion_id, perfil:perfiles(nombre, email), ministerio:ministerios(nombre), funcion:funciones(nombre)')
      .in('servicio_id', ids)
    asignaciones = data ?? []
  }

  // Filas: ministerio → función
  const filas = new Map()
  for (const a of asignaciones) {
    const clave = `${a.ministerio_id}:${a.funcion_id ?? 0}`
    if (!filas.has(clave)) {
      filas.set(clave, {
        clave,
        ministerio: a.ministerio?.nombre ?? 'Sin ministerio',
        funcion: a.funcion?.nombre ?? 'Sin función',
        celdas: {},
      })
    }
    const f = filas.get(clave)
    ;(f.celdas[a.servicio_id] ??= []).push(a)
  }
  const lista = [...filas.values()].sort((a, b) => a.ministerio.localeCompare(b.ministerio) || a.funcion.localeCompare(b.funcion))
  const ministerios = [...new Set(lista.map((f) => f.ministerio))]

  return (
    <main className="contenedor mx-contenedor">
      <Cabecera sesion={sesion} activo="mensual" />

      <div className="titulo-fila">
        <div>
          <h1>Servidores por domingo</h1>
          <p className="sub">Vista mensual de todos los ministerios. Tus turnos aparecen destacados.</p>
        </div>
      </div>

      <div className="mx-nav">
        <Link className="btn btn-chico btn-enlace" href={`/mensual?mes=${r.anterior}`}>← Anterior</Link>
        <strong className="mx-mes">{r.titulo}</strong>
        <Link className="btn btn-chico btn-enlace" href={`/mensual?mes=${r.siguiente}`}>Siguiente →</Link>
      </div>

      {error && <div className="aviso aviso-error">No pudimos cargar el mes. Recarga la página.</div>}

      {domingos.length === 0 ? (
        <div className="panel vacio">No hay servicios programados los domingos de este mes.</div>
      ) : (
        <div className="panel mx-scroll">
          <table className="mx-tabla">
            <thead>
              <tr>
                <th className="mx-fija" scope="col">Ministerio / función</th>
                {domingos.map((s) => (
                  <th key={s.id} scope="col">
                    <Link href={`/servicio/${s.id}`} className="mx-col">
                      <span className="mx-dia">dom {Number(s.fecha.slice(8, 10))}</span>
                      <span className="mx-hora mono">{hora(s.hora_inicio)}</span>
                      <span className="mx-titulo">{s.titulo}</span>
                    </Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lista.length === 0 && (
                <tr><td className="mx-fija" colSpan={domingos.length + 1}>Aún no hay servidores asignados este mes.</td></tr>
              )}
              {ministerios.map((m) => (
                <MinisterioFilas key={m} nombre={m} filas={lista.filter((f) => f.ministerio === m)} domingos={domingos} yo={user.id} />
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mx-leyenda">
        {Object.entries(ESTADO).map(([k, t]) => (
          <span key={k} className="mx-ley"><i className={`mx-punto mx-${k}`} /> {t}</span>
        ))}
      </div>
    </main>
  )
}

function MinisterioFilas({ nombre, filas, domingos, yo }) {
  return (
    <>
      <tr className="mx-grupo">
        <th className="mx-fija" scope="rowgroup" colSpan={domingos.length + 1}>{nombre}</th>
      </tr>
      {filas.map((f) => (
        <tr key={f.clave}>
          <th className="mx-fija mx-funcion" scope="row">{f.funcion}</th>
          {domingos.map((s) => (
            <td key={s.id}>
              {(f.celdas[s.id] ?? []).map((a, i) => (
                <div key={i} className={`mx-persona mx-${a.estado}${a.perfil_id === yo ? ' mx-yo' : ''}`} title={ESTADO[a.estado] ?? a.estado}>
                  <i className={`mx-punto mx-${a.estado}`} />
                  {nombrePersona(a.perfil)}
                </div>
              ))}
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}
