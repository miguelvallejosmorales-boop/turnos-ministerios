import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import Cabecera from '@/components/Cabecera'
import Rider3D from '@/components/Rider3D'

export const dynamic = 'force-dynamic'

export default async function Rider() {
  const sesion = await obtenerSesion()
  if (!sesion.esLider) redirect('/')

  return (
    <main className="contenedor rd-contenedor">
      <Cabecera sesion={sesion} activo="rider" />
      <div className="titulo-fila">
        <div>
          <h1>Rider técnico</h1>
          <p className="sub">Pantalla → instrumentos → escenario → público. Arrastra para rotar la vista.</p>
        </div>
      </div>
      <Rider3D />
    </main>
  )
}
