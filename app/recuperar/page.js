import Link from 'next/link'
import { recuperarClave } from '@/app/acciones'
import Avisos from '@/components/Avisos'
import Marca from '@/components/Marca'

export default async function Recuperar({ searchParams }) {
  const { error, mensaje } = await searchParams
  return (
    <main className="auth">
      <Marca grande />
      <h1>Recupera tu contraseña</h1>
      <p className="sub">Te enviaremos un enlace para crear una nueva.</p>
      <Avisos error={error} mensaje={mensaje} />
      <form action={recuperarClave}>
        <label className="campo"><span>Correo</span>
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <button className="btn btn-primario ancho" type="submit">Enviar enlace</button>
      </form>
      <p className="auth-pie"><Link className="link" href="/login">Volver</Link></p>
    </main>
  )
}
