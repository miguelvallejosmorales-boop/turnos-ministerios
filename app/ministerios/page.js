import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import { crearMinisterio, agregarFuncion, quitarFuncion, agregarMiembro, cambiarLider, quitarMiembro } from '@/app/gestion-acciones'
import { nombrePersona } from '@/lib/formato'
import Avisos from '@/components/Avisos'
import Cabecera from '@/components/Cabecera'

export const dynamic = 'force-dynamic'

export default async function Ministerios({ searchParams }) {
  const { error, mensaje } = await searchParams
  const sesion = await obtenerSesion()
  if (!sesion.esLider) redirect('/')
  const { supabase, esPastor, esAdmin } = sesion

  const [{ data: ministerios }, { data: funciones }, { data: miembros }, { data: personas }] = await Promise.all([
    supabase.from('ministerios').select('id, nombre').order('nombre'),
    supabase.from('funciones').select('id, nombre, ministerio_id').order('nombre'),
    supabase.from('miembros_ministerio').select('perfil_id, ministerio_id, es_lider, perfil:perfiles(nombre, email)'),
    supabase.from('perfiles').select('id, nombre, email').eq('activo', true).order('nombre'),
  ])

  const visibles = (ministerios ?? []).filter((m) => sesion.puedeGestionar(m.id))

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="ministerios" />
      <div className="titulo-fila" style={{ marginBottom: 6 }}>
        <h1>Ministerios</h1>
        <Link className="btn btn-primario btn-enlace" href="/servidores/nuevo">{esPastor ? 'Agregar persona' : 'Agregar servidor'}</Link>
      </div>
      <p className="sub" style={{ marginBottom: 20 }}>
        {esPastor ? 'Servidores, líderes y funciones de todos los ministerios.' : 'Servidores y funciones de tu ministerio.'}
      </p>
      <Avisos error={error} mensaje={mensaje} />

      {esAdmin && (
        <form action={crearMinisterio} className="panel formulario fila-form" style={{ marginTop: 0 }}>
          <input name="nombre" placeholder="Nombre del nuevo ministerio" required aria-label="Nombre del nuevo ministerio" />
          <button className="btn btn-primario" type="submit">Crear ministerio</button>
        </form>
      )}

      {visibles.map((m) => {
        const fs = (funciones ?? []).filter((f) => f.ministerio_id === m.id)
        const ms = (miembros ?? [])
          .filter((x) => x.ministerio_id === m.id)
          .sort((a, b) => Number(b.es_lider) - Number(a.es_lider) || nombrePersona(a.perfil).localeCompare(nombrePersona(b.perfil)))
        const idsMiembros = new Set(ms.map((x) => x.perfil_id))
        const disponibles = (personas ?? []).filter((p) => !idsMiembros.has(p.id))
        return (
          <section key={m.id}>
            <div className="fila-sup" style={{ alignItems: 'baseline' }}>
              <h2>{m.nombre}</h2>
              <Link className="link sub" style={{ fontSize: 13 }} href={`/servidores/nuevo?ministerio=${m.id}`}>+ Nuevo en {m.nombre}</Link>
            </div>
            <div className="panel">
              <p className="grupo" style={{ borderTop: 0 }}>Equipo<span className="contador mono">{ms.length}</span></p>
              <ul className="lista lista-bloque">
                {ms.length === 0 && <li className="sub">Aún no hay servidores en este ministerio.</li>}
                {ms.map((x) => {
                  // El líder no puede modificar a otros líderes; pastor y admin sí
                  const editable = esPastor || !x.es_lider
                  return (
                    <li key={x.perfil_id}>
                      <div className="fila-sup">
                        <p className="principal">{nombrePersona(x.perfil)}</p>
                        <span className={`badge ${x.es_lider ? 'badge-lider' : 'badge-rechazado'}`}>{x.es_lider ? 'Líder' : 'Servidor'}</span>
                      </div>
                      {editable && (
                        <div className="fila-form">
                          {esPastor && (
                            <form action={cambiarLider}>
                              <input type="hidden" name="perfil_id" value={x.perfil_id} />
                              <input type="hidden" name="ministerio_id" value={m.id} />
                              <input type="hidden" name="es_lider" value={x.es_lider ? 'false' : 'true'} />
                              <button className="btn btn-chico" type="submit">{x.es_lider ? 'Quitar liderazgo' : 'Hacer líder'}</button>
                            </form>
                          )}
                          <form action={quitarMiembro}>
                            <input type="hidden" name="perfil_id" value={x.perfil_id} />
                            <input type="hidden" name="ministerio_id" value={m.id} />
                            <button className="btn btn-chico btn-peligro" type="submit">Quitar del ministerio</button>
                          </form>
                        </div>
                      )}
                    </li>
                  )
                })}
                {disponibles.length > 0 && (
                  <li>
                    <form action={agregarMiembro} className="fila-form" style={{ marginTop: 0 }}>
                      <input type="hidden" name="ministerio_id" value={m.id} />
                      <select name="perfil_id" required aria-label={`Persona para ${m.nombre}`}>
                        {disponibles.map((p) => <option key={p.id} value={p.id}>{nombrePersona(p)}</option>)}
                      </select>
                      {esPastor ? (
                        <select name="es_lider" aria-label="Tipo" defaultValue="false">
                          <option value="false">Como servidor</option>
                          <option value="true">Como líder</option>
                        </select>
                      ) : (
                        <input type="hidden" name="es_lider" value="false" />
                      )}
                      <button className="btn btn-chico btn-primario" type="submit">Agregar</button>
                    </form>
                  </li>
                )}
              </ul>

              <p className="grupo">Funciones<span className="contador mono">{fs.length}</span></p>
              <ul className="lista">
                {fs.map((f) => (
                  <li key={f.id}>
                    <span>{f.nombre}</span>
                    <form action={quitarFuncion}>
                      <input type="hidden" name="id" value={f.id} />
                      <button className="btn btn-chico btn-peligro" type="submit">Quitar</button>
                    </form>
                  </li>
                ))}
                <li>
                  <form action={agregarFuncion} className="fila-form" style={{ marginTop: 0, width: '100%' }}>
                    <input type="hidden" name="ministerio_id" value={m.id} />
                    <input name="nombre" placeholder="Nueva función" required aria-label={`Nueva función en ${m.nombre}`} />
                    <button className="btn btn-chico" type="submit">Agregar</button>
                  </form>
                </li>
              </ul>
            </div>
          </section>
        )
      })}
      <p className="sub" style={{ marginTop: 20, fontSize: 13 }}>
        ¿La persona no tiene cuenta? Usa “Agregar” arriba: creamos su cuenta y la sumamos al ministerio.
      </p>
    </div>
  )
}
