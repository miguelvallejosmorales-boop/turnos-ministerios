import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import { cambiarRol } from '@/app/gestion-acciones'
import { nombrePersona, ROLES } from '@/lib/formato'
import Avisos from '@/components/Avisos'
import Cabecera from '@/components/Cabecera'

export const dynamic = 'force-dynamic'

export default async function Personas({ searchParams }) {
  const { error, mensaje } = await searchParams
  const sesion = await obtenerSesion()
  if (!sesion.esPastor) redirect('/')
  const { supabase, user, esAdmin } = sesion

  const [{ data: perfiles }, { data: miembros }] = await Promise.all([
    supabase.from('perfiles').select('id, nombre, email, rol, activo').order('nombre'),
    supabase.from('miembros_ministerio').select('perfil_id, es_lider, ministerio:ministerios(nombre)'),
  ])
  const usuarios = perfiles ?? []
  // El pastor asigna servidores y pastores; solo el admin asigna administradores
  const opciones = esAdmin ? Object.entries(ROLES) : Object.entries(ROLES).filter(([v]) => v !== 'admin')

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="personas" />
      <h1>Personas</h1>
      <p className="sub" style={{ marginBottom: 20 }}>
        Roles de la iglesia. {esAdmin ? 'Puedes asignar servidores, pastores y administradores.' : 'Puedes asignar servidores y pastores.'}
      </p>
      <Avisos error={error} mensaje={mensaje} />

      <div className="panel">
        <ul className="lista lista-bloque">
          {usuarios.map((p) => {
            const mins = (miembros ?? [])
              .filter((x) => x.perfil_id === p.id)
              .map((x) => `${x.ministerio?.nombre}${x.es_lider ? ' (líder)' : ''}`)
            const esYo = p.id === user.id
            const bloqueado = esYo || (!esAdmin && p.rol === 'admin')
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
                  <div style={{ textAlign: 'right' }}>
                    <span className="badge badge-lider">{ROLES[p.rol] ?? p.rol}</span>
                    {esAdmin && !esYo && <p style={{ marginTop: 6 }}><Link className="link sub" href={`/?ver=${p.id}`}>Ver como</Link></p>}
                  </div>
                </div>
                {!bloqueado && (
                  <form action={cambiarRol} className="fila-form">
                    <input type="hidden" name="perfil_id" value={p.id} />
                    <select name="rol" defaultValue={p.rol} aria-label={`Rol de ${nombrePersona(p)}`}>
                      {opciones.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                    </select>
                    <select name="activo" defaultValue={String(p.activo)} aria-label="Estado de la cuenta">
                      <option value="true">Activo</option>
                      <option value="false">Inactivo</option>
                    </select>
                    <button className="btn btn-chico" type="submit">Guardar</button>
                  </form>
                )}
              </li>
            )
          })}
        </ul>
      </div>
      <p className="sub" style={{ marginTop: 16, fontSize: 13 }}>
        Los líderes se asignan por ministerio, en la sección Ministerios.
      </p>
    </div>
  )
}
