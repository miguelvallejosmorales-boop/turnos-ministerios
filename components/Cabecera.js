import Link from 'next/link'
import { cerrarSesion } from '@/app/acciones'
import Marca from './Marca'

export default function Cabecera({ sesion, activo }) {
  // Para todos los usuarios activos
  const links = [
    { id: 'inicio', href: '/', texto: 'Mi servicio' },
    { id: 'mensual', href: '/mensual', texto: 'Mes' },
  ]

  // Líderes, pastores y admin
  if (sesion.esLider) {
    links.push({ id: 'calendario', href: '/calendario', texto: 'Calendario' })
    links.push({ id: 'ministerios', href: '/ministerios', texto: 'Ministerios' })
    links.push({ id: 'rider', href: '/rider', texto: 'Rider' })
  }

  // Pastores y admin
  if (sesion.esPastor) links.push({ id: 'personas', href: '/personas', texto: 'Personas' })

  // Solo admin
  if (sesion.esAdmin) links.push({ id: 'admin', href: '/admin', texto: 'Admin' })

  return (
    <header className="cabecera">
      <div className="cabecera-fila">
        <Marca />
        <form action={cerrarSesion}>
          <button type="submit" className="btn btn-texto">Salir</button>
        </form>
      </div>
      <nav className="nav" aria-label="Secciones">
        {links.map((l) => (
          <Link
            key={l.id}
            href={l.href}
            className={l.id === activo ? 'nav-activo' : undefined}
            aria-current={l.id === activo ? 'page' : undefined}
          >
            {l.texto}
          </Link>
        ))}
      </nav>
    </header>
  )
}
