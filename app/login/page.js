import Link from 'next/link'
import { iniciarSesion } from '@/app/acciones'
import Avisos from '@/components/Avisos'
import Marca from '@/components/Marca'

export default async function Login({ searchParams }) {
  const { error, mensaje } = await searchParams
  return (
    <main className="auth">
      <Marca />
      <h1>Entra a tu cuenta</h1>
      <p className="sub">Revisa tus turnos y confirma tu asistencia.</p>
      <Avisos error={error} mensaje={mensaje} />
      <form action={iniciarSesion}>
        <label className="campo"><span>Correo</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className="campo"><span>Contraseña</span>
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className="btn btn-primario ancho" type="submit">Entrar</button>
      </form>
      <p className="auth-pie">
        <Link className="link" href="/recuperar">Olvidé mi contraseña</Link> · <Link className="link" href="/registro">Crear cuenta</Link>
      </p>
    </main>
  )
}
