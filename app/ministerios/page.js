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
  const { supabase } = sesion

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
      <h1>Ministerios</h1>
      <p className="sub" style={{ marginBottom: 20 }}>Funciones y miembros de cada ministerio.</p>
      <Avisos error={error} mensaje={mensaje} />

      {sesion.esAdmin && (
        <form action={crearMinisterio} className="panel formulario fila-form" style={{ marginTop: 0 }}>
          <input name="nombre" placeholder="Nombre del nuevo ministerio" required aria-label="Nombre del nuevo ministerio" />
          <button className="btn btn-primario" type="submit">Crear ministerio</button>
        </form>
      )}

      {visibles.map((m) => {
        const fs = (funciones ?? []).filter((f) => f.ministerio_id === m.id)
        const ms = (miembros ?? [])
          .filter((x) => x.ministerio_id === m.id)
          .sort((a, b) => nombrePersona(a.perfil).localeCompare(nombrePersona(b.perfil)))
        const idsMiembros = new Set(ms.map((x) => x.perfil_id))
        const disponibles = (personas ?? []).filter((p) => !idsMiembros.has(p.id))
        return (
          <section key={m.id}>
            <h2>{m.nombre}</h2>
            <div className="panel">
              <p className="grupo" style={{ borderTop: 0 }}>Funciones<span className="contador mono">{fs.length}</span></p>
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

              <p className="grupo">Miembros<span className="contador mono">{ms.length}</span></p>
              <ul className="lista lista-bloque">
                {ms.map((x) => (
                  <li key={x.perfil_id}>
                    <div className="fila-sup">
                      <p className="principal">{nombrePersona(x.perfil)}</p>
                      {x.es_lider && <span className="badge badge-lider">Líder</span>}
                    </div>
                    <div className="fila-form">
                      <form action={cambiarLider}>
                        <input type="hidden" name="perfil_id" value={x.perfil_id} />
                        <input type="hidden" name="ministerio_id" value={m.id} />
                        <input type="hidden" name="es_lider" value={x.es_lider ? 'false' : 'true'} />
                        <button className="btn btn-chico" type="submit">{x.es_lider ? 'Quitar liderazgo' : 'Hacer líder'}</button>
                      </form>
                      <form action={quitarMiembro}>
                        <input type="hidden" name="perfil_id" value={x.perfil_id} />
                        <input type="hidden" name="ministerio_id" value={m.id} />
                        <button className="btn btn-chico btn-peligro" type="submit">Quitar</button>
                      </form>
                    </div>
                  </li>
                ))}
                {disponibles.length > 0 && (
                  <li>
                    <form action={agregarMiembro} className="fila-form" style={{ marginTop: 0 }}>
                      <input type="hidden" name="ministerio_id" value={m.id} />
                      <select name="perfil_id" required aria-label={`Persona para ${m.nombre}`}>
                        {disponibles.map((p) => <option key={p.id} value={p.id}>{nombrePersona(p)}</option>)}
                      </select>
                      <select name="es_lider" aria-label="Tipo de miembro" defaultValue="false">
                        <option value="false">Servidor</option>
                        <option value="true">Líder</option>
                      </select>
                      <button className="btn btn-chico" type="submit">Agregar</button>
                    </form>
                  </li>
                )}
              </ul>
            </div>
          </section>
        )
      })}
    </div>
  )
}
