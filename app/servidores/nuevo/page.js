import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import Cabecera from '@/components/Cabecera'
import FormNuevoServidor from '@/components/FormNuevoServidor'

export const dynamic = 'force-dynamic'

export default async function NuevoServidor({ searchParams }) {
  const { ministerio } = await searchParams
  const sesion = await obtenerSesion()
  if (!sesion.esLider) redirect('/')

  const { data } = await sesion.supabase.from('ministerios').select('id, nombre').eq('activo', true).order('nombre')
  const ministerios = (data ?? []).filter((m) => sesion.puedeGestionar(m.id))
  const inicial = ministerios.some((m) => m.id === Number(ministerio)) ? Number(ministerio) : undefined

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="ministerios" />
      <p style={{ marginBottom: 8 }}><Link className="link sub" href="/ministerios">← Ministerios</Link></p>
      <h1>Agregar {sesion.esPastor ? 'servidor o líder' : 'servidor'}</h1>
      <p className="sub" style={{ marginBottom: 20 }}>
        Si la persona no tiene cuenta, la creamos con una contraseña temporal. Si ya la tiene, solo la sumamos al ministerio.
      </p>
      {ministerios.length === 0 ? (
        <p className="panel vacio">No tienes ministerios a tu cargo.</p>
      ) : (
        <FormNuevoServidor ministerios={ministerios} ministerioInicial={inicial} puedeLider={sesion.esPastor} />
      )}
    </div>
  )
}
