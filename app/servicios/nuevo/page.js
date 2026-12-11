import Link from 'next/link'
import { redirect } from 'next/navigation'
import { obtenerSesion } from '@/lib/sesion'
import { crearServicio } from '@/app/gestion-acciones'
import Avisos from '@/components/Avisos'
import Cabecera from '@/components/Cabecera'

export default async function NuevoServicio({ searchParams }) {
  const { error } = await searchParams
  const sesion = await obtenerSesion()
  if (!sesion.esLider) redirect('/')

  return (
    <div className="contenedor">
      <Cabecera sesion={sesion} activo="calendario" />
      <h1 style={{ marginBottom: 20 }}>Nuevo servicio</h1>
      <Avisos error={error} />
      <form action={crearServicio} className="panel formulario">
        <label className="campo"><span>Nombre</span>
          <input name="titulo" placeholder="Ej: Culto dominical" required />
        </label>
        <label className="campo"><span>Fecha</span>
          <input name="fecha" type="date" required />
        </label>
        <div className="dos-col">
          <label className="campo"><span>Inicio</span><input name="hora_inicio" type="time" required /></label>
          <label className="campo"><span>Término</span><input name="hora_fin" type="time" required /></label>
        </div>
        <label className="campo"><span>Notas (opcional)</span>
          <input name="notas" placeholder="Ej: Santa Cena, visita invitada" />
        </label>
        <div className="acciones">
          <button className="btn btn-primario" type="submit">Crear servicio</button>
          <Link className="btn btn-enlace" href="/calendario">Cancelar</Link>
        </div>
      </form>
    </div>
  )
}
