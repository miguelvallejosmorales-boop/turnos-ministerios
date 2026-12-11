import Link from 'next/link'
import { nuevaClave } from '@/app/acciones'
import Avisos from '@/components/Avisos'
import Marca from '@/components/Marca'

export default async function NuevaClave({ searchParams }) {
  const { error, mensaje } = await searchParams
  return (
    <main className="auth">
      <Marca grande />
      <h1>Nueva contraseña</h1>
      <p className="sub">Elige una que puedas recordar.</p>
      <Avisos error={error} mensaje={mensaje} />
      <form action={nuevaClave}>
        <label className="campo"><span>Contraseña nueva</span>
          <input name="password" type="password" autoComplete="new-password" minLength={6} required />
        </label>
        <label className="campo"><span>Repite la contraseña</span>
          <input name="confirmar" type="password" autoComplete="new-password" minLength={6} required />
        </label>
        <button className="btn btn-primario ancho" type="submit">Guardar</button>
      </form>
      <p className="auth-pie"><Link className="link" href="/">Volver al inicio</Link></p>
    </main>
  )
}
