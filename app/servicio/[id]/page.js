import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import { asignar, reemplazar, quitarAsignacion } from '@/app/gestion-acciones'
import { fechaLarga, hora, nombrePersona, resumenEstados } from '@/lib/formato'
import Badge from '@/components/Badge'
import Avisos from '@/components/Avisos'
import Cabecera from '@/components/Cabecera'

export const dynamic = 'force-dynamic'

export default async function Servicio({ params, searchParams }) {
  const { id } = await params
  const { error, mensaje } = await searchParams
  const sesion = await obtenerSesion()
  if (!sesion.esLider) redirect('/')
  const { supabase } = sesion

  const sid = Number(id)
  if (!Number.isInteger(sid)) notFound()
  const { data: servicio } = await supabase.from('servicios').select('*').eq('id', sid).maybeSingle()
  if (!servicio) notFound()

  const [{ data: asig }, { data: ministerios }, { data: funciones }, { data: personas }] = await Promise.all([
    supabase.from('asignaciones')
      .select('id, perfil_id, ministerio_id, estado, hora_llegada, comentario, perfil:perfiles(nombre, email), ministerio:ministerios(nombre), funcion:funciones(nombre)')
      .eq('servicio_id', servicio.id),
    supabase.from('ministerios').select('id, nombre').eq('activo', true).order('nombre'),
    supabase.from('funciones').select('id, nombre, ministerio_id').order('nombre'),
    supabase.from('perfiles').select('id, nombre, email').eq('activo', true).order('nombre'),
  ])

  const asignaciones = (asig ?? []).sort((a, b) => (a.ministerio?.nombre ?? '').localeCompare(b.ministerio?.nombre ?? ''))
  const gestionables = (ministerios ?? []).filter((m) => sesion.puedeGestionar(m.id))
  const grupos = [...new Set(asignaciones.map((a) => a.ministerio?.nombre ?? 'Sin ministerio'))]
  const gente = personas ?? []

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="calendario" />
      <p style={{ marginBottom: 8 }}><Link className="link sub" href="/calendario">← Calendario</Link></p>
      <h1 className="mono" style={{ fontWeight: 500 }}>{fechaLarga(servicio.fecha)}</h1>
      <p className="sub">{servicio.titulo} · <span className="mono">{hora(servicio.hora_inicio)}–{hora(servicio.hora_fin)}</span></p>
      {servicio.notas && <p className="nota">{servicio.notas}</p>}
      <p className="resumen-estados" style={{ margin: '8px 0 20px' }}>{resumenEstados(asignaciones)}</p>

      <Avisos error={error} mensaje={mensaje} />

      <h2>Servidores del día<span className="contador mono">{asignaciones.length}</span></h2>
      <div className="panel">
        {asignaciones.length === 0 && <p className="vacio">Todavía no hay servidores asignados.</p>}
        {grupos.map((g, i) => (
          <div key={g}>
            <p className="grupo" style={i === 0 ? { borderTop: 0 } : undefined}>{g}</p>
            <ul className="lista lista-bloque">
              {asignaciones.filter((a) => (a.ministerio?.nombre ?? 'Sin ministerio') === g).map((a) => (
                <li key={a.id}>
                  <div className="fila-sup">
                    <div>
                      <p className="principal">{nombrePersona(a.perfil)}</p>
                      <p className="secundario">{a.funcion?.nombre ?? 'Sin función'} · llega <span className="mono">{hora(a.hora_llegada)}</span></p>
                      {a.comentario && <p className="nota">“{a.comentario}”</p>}
                    </div>
                    <Badge estado={a.estado} />
                  </div>
                  {sesion.puedeGestionar(a.ministerio_id) && (
                    <div className="fila-form">
                      <form action={reemplazar} className="fila-form" style={{ marginTop: 0, flex: '1 1 260px' }}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="servicio_id" value={servicio.id} />
                        <select name="perfil_id" defaultValue={a.perfil_id} aria-label={`Reemplazar a ${nombrePersona(a.perfil)}`}>
                          {gente.map((p) => <option key={p.id} value={p.id}>{nombrePersona(p)}</option>)}
                        </select>
                        <button className="btn btn-chico" type="submit">Cambiar</button>
                      </form>
                      <form action={quitarAsignacion}>
                        <input type="hidden" name="id" value={a.id} />
                        <input type="hidden" name="servicio_id" value={servicio.id} />
                        <button className="btn btn-chico btn-peligro" type="submit">Quitar</button>
                      </form>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {gestionables.length > 0 && (
        <>
          <h2>Asignar servidor</h2>
          <form action={asignar} className="panel formulario">
            <input type="hidden" name="servicio_id" value={servicio.id} />
            <label className="campo"><span>Ministerio y función</span>
              <select name="combo" required>
                {gestionables.map((m) => (
                  <optgroup key={m.id} label={m.nombre}>
                    {(funciones ?? []).filter((f) => f.ministerio_id === m.id).map((f) => (
                      <option key={f.id} value={`${m.id}:${f.id}`}>{m.nombre} · {f.nombre}</option>
                    ))}
                    <option value={`${m.id}:`}>{m.nombre} · sin función</option>
                  </optgroup>
                ))}
              </select>
            </label>
            <div className="dos-col">
              <label className="campo"><span>Persona</span>
                <select name="perfil_id" required>
                  {gente.map((p) => <option key={p.id} value={p.id}>{nombrePersona(p)}</option>)}
                </select>
              </label>
              <label className="campo"><span>Hora de llegada</span>
                <input name="hora_llegada" type="time" />
              </label>
            </div>
            <button className="btn btn-primario" type="submit">Asignar</button>
          </form>
        </>
      )}
    </div>
  )
}
