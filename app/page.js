import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { cerrarSesion, responderTurno } from '@/app/acciones'
import { fechaLarga, fechaCorta, hora, hoyChile, diasHasta } from '@/lib/formato'
import Badge from '@/components/Badge'
import Avisos from '@/components/Avisos'
import Marca from '@/components/Marca'

export const dynamic = 'force-dynamic'

const CAMPOS = `id, estado, hora_llegada, comentario, servicio_id,
  servicio:servicios!inner(id, titulo, fecha, hora_inicio, hora_fin),
  ministerio:ministerios(nombre),
  funcion:funciones(nombre)`

export default async function Inicio({ searchParams }) {
  const { error: errorUrl, mensaje } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: perfil } = await supabase.from('perfiles').select('nombre, rol').eq('id', user.id).maybeSingle()
  const nombre = (perfil?.nombre || user.email.split('@')[0]).split(' ')[0]

  const { data: filas, error } = await supabase
    .from('asignaciones')
    .select(CAMPOS)
    .eq('perfil_id', user.id)
    .gte('servicio.fecha', hoyChile())

  const turnos = (filas ?? []).sort((a, b) =>
    (a.servicio.fecha + a.servicio.hora_inicio).localeCompare(b.servicio.fecha + b.servicio.hora_inicio))
  const proximo = turnos.find((t) => t.estado !== 'rechazado')
  const siguientes = turnos.filter((t) => t.id !== proximo?.id)

  let equipo = []
  if (proximo) {
    const { data } = await supabase
      .from('asignaciones')
      .select('id, estado, perfil:perfiles(nombre, email), ministerio:ministerios(nombre), funcion:funciones(nombre)')
      .eq('servicio_id', proximo.servicio_id)
      .neq('id', proximo.id)
    equipo = (data ?? []).sort((a, b) => (a.ministerio?.nombre ?? '').localeCompare(b.ministerio?.nombre ?? ''))
  }

  return (
    <div className="contenedor">
      <header className="cabecera">
        <Marca />
        <form action={cerrarSesion}>
          <button className="btn btn-texto" type="submit">Salir</button>
        </form>
      </header>

      <section className="saludo">
        <h1>Hola, {nombre}</h1>
        <p className="sub">{proximo ? `Tu próximo servicio es ${diasHasta(proximo.servicio.fecha)}.` : 'Por ahora no tienes servicios por delante.'}</p>
      </section>

      <Avisos error={errorUrl || (error && 'No pudimos cargar tus turnos. Recarga la página.')} mensaje={mensaje} />

      {proximo ? (
        <section className="panel destacado" aria-labelledby="proximo">
          <div className="destacado-top">
            <div>
              <p id="proximo" className="fecha-grande mono">{fechaLarga(proximo.servicio.fecha)}</p>
              <p className="titulo-servicio">{proximo.servicio.titulo}</p>
            </div>
            <Badge estado={proximo.estado} />
          </div>

          <dl className="datos">
            <div className="dato"><dt>Rol</dt><dd>{proximo.funcion?.nombre ?? 'Por definir'}</dd></div>
            <div className="dato"><dt>Ministerio</dt><dd>{proximo.ministerio?.nombre}</dd></div>
            <div className="dato"><dt>Llegada</dt><dd className="mono">{hora(proximo.hora_llegada)}</dd></div>
            <div className="dato"><dt>Servicio</dt><dd className="mono">{hora(proximo.servicio.hora_inicio)} – {hora(proximo.servicio.hora_fin)}</dd></div>
            {proximo.comentario && <div className="dato"><dt>Tu nota</dt><dd>{proximo.comentario}</dd></div>}
          </dl>

          <form action={responderTurno}>
            <input type="hidden" name="id" value={proximo.id} />
            <label className="campo campo-respuesta"><span>Nota para tu líder (opcional)</span>
              <input name="comentario" placeholder="Ej: llego 10 minutos más tarde" />
            </label>
            <div className="acciones">
              {proximo.estado !== 'confirmado' && <button className="btn btn-primario" name="estado" value="confirmado" type="submit">Confirmar</button>}
              {proximo.estado !== 'cambio_solicitado' && <button className="btn" name="estado" value="cambio_solicitado" type="submit">Pedir cambio</button>}
              <button className="btn" name="estado" value="rechazado" type="submit">No puedo</button>
            </div>
          </form>
        </section>
      ) : (
        <section className="panel vacio">
          Cuando un líder te asigne un turno, lo verás aquí con tu rol y hora de llegada.
        </section>
      )}

      {proximo && (
        <section>
          <h2>Tu equipo ese día<span className="contador mono">{equipo.length}</span></h2>
          <div className="panel">
            {equipo.length === 0 ? (
              <p className="vacio">Aún no hay más personas asignadas.</p>
            ) : (
              <ul className="lista">
                {equipo.map((p) => (
                  <li key={p.id}>
                    <div>
                      <p className="principal">{p.perfil?.nombre || p.perfil?.email}</p>
                      <p className="secundario">{p.ministerio?.nombre}{p.funcion ? ` · ${p.funcion.nombre}` : ''}</p>
                    </div>
                    <Badge estado={p.estado} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      {siguientes.length > 0 && (
        <section>
          <h2>Próximos turnos<span className="contador mono">{siguientes.length}</span></h2>
          <div className="panel">
            <ul className="lista">
              {siguientes.map((t) => (
                <li key={t.id}>
                  <div>
                    <p className="principal"><span className="mono">{fechaCorta(t.servicio.fecha)} · {hora(t.hora_llegada ?? t.servicio.hora_inicio)}</span></p>
                    <p className="secundario">{t.ministerio?.nombre}{t.funcion ? ` · ${t.funcion.nombre}` : ''}</p>
                  </div>
                  {t.estado === 'pendiente' ? (
                    <form action={responderTurno} className="acciones" style={{ marginTop: 0 }}>
                      <input type="hidden" name="id" value={t.id} />
                      <button className="btn btn-primario btn-chico" name="estado" value="confirmado" type="submit">Confirmar</button>
                      <button className="btn btn-chico" name="estado" value="rechazado" type="submit">No puedo</button>
                    </form>
                  ) : (
                    <Badge estado={t.estado} />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}
