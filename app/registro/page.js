import Link from 'next/link'
import { registrarse } from '@/app/acciones'
import Avisos from '@/components/Avisos'
import Marca from '@/components/Marca'

export default async function Registro({ searchParams }) {
  const { error, mensaje } = await searchParams
  return (
    <main className="auth">
      <Marca grande />
      <h1>Crea tu cuenta</h1>
      <p className="sub">Tu líder te sumará al ministerio donde sirves.</p>
      <Avisos error={error} mensaje={mensaje} />
      <form action={registrarse}>
        <label className="campo"><span>Nombre y apellido</span>
          <input name="nombre" autoComplete="name" required />
        </label>
        <label className="campo"><span>Correo</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="campo"><span>Contraseña</span>
          <input name="password" type="password" autoComplete="new-password" minLength={6} required />
        </label>
        <button className="btn btn-primario ancho" type="submit">Crear cuenta</button>
      </form>
      <p className="auth-pie">¿Ya tienes cuenta? <Link className="link" href="/login">Entra aquí</Link></p>
    </main>
  )
}
