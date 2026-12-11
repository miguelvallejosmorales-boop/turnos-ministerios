import { cerrarSesion } from '@/app/acciones'
import Marca from '@/components/Marca'

export const dynamic = 'force-dynamic'

export default function Pendiente() {
  return (
    <main className="auth">
      <Marca grande />
      <h1>Cuenta pendiente de aprobación</h1>
      <p className="sub">
        Tu cuenta ya está creada. Un pastor o administrador debe aprobarla antes de que puedas ver tus turnos.
        Si ya te avisaron que fue aprobada, vuelve a entrar.
      </p>
      <form action={cerrarSesion}>
        <button className="btn ancho" type="submit">Salir</button>
      </form>
    </main>
  )
}
