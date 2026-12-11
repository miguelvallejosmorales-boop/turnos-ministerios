import '@fontsource/plus-jakarta-sans/400.css'
import '@fontsource/plus-jakarta-sans/500.css'
import '@fontsource/plus-jakarta-sans/600.css'
import '@fontsource/jetbrains-mono/400.css'
import '@fontsource/jetbrains-mono/500.css'
import './globals.css'

export const metadata = {
  title: 'Mi Servicio - Ministerios',
  description: 'The Awakening Church · Cuándo sirves, con quién y a qué hora llegar.',
}

export const viewport = { themeColor: '#F8F6F2' }

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
