'use server'

import { randomInt } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { obtenerSesion } from '@/lib/sesion'
import { createAdminClient } from '@/lib/supabase/admin'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function claveTemporal() {
  const letras = 'abcdefghjkmnpqrstuvwxyz'
  let s = ''
  for (let i = 0; i < 4; i++) s += letras[randomInt(letras.length)]
  return `Servir-${s}${randomInt(1000, 10000)}`
}

export async function crearServidor(_previo, fd) {
  const sesion = await obtenerSesion()
  const nombre = String(fd.get('nombre') ?? '').trim().slice(0, 80)
  const email = String(fd.get('email') ?? '').trim().toLowerCase().slice(0, 120)
  const telefono = String(fd.get('telefono') ?? '').replace(/[^\d+\s-]/g, '').trim().slice(0, 20)
  const ministerioId = Number(fd.get('ministerio_id'))
  const esLider = fd.get('es_lider') === 'true'

  // Validaciones de datos y permisos ANTES de usar la clave service_role
  if (nombre.length < 2 || !email || !Number.isInteger(ministerioId) || ministerioId <= 0) {
    return { error: 'Completa nombre, correo y ministerio.' }
  }
  if (!EMAIL_RE.test(email)) return { error: 'Revisa el correo.' }
  if (!sesion.puedeGestionar(ministerioId)) return { error: 'Solo puedes agregar servidores a tu ministerio.' }
  if (esLider && !sesion.esPastor) return { error: 'Solo un pastor o administrador puede agregar líderes.' }
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return { error: 'Falta configurar SUPABASE_SERVICE_ROLE_KEY en el servidor.' }

  const admin = createAdminClient()
  let { data: perfil } = await admin.from('perfiles').select('id, nombre').eq('email', email).maybeSingle()
  let clave = null

  if (!perfil) {
    clave = claveTemporal()
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password: clave,
      email_confirm: true,
      user_metadata: { nombre },
    })
    if (error) {
      return {
        error: /already|registered|exists/i.test(error.message)
          ? 'Ese correo ya tiene una cuenta, pero sin perfil. Avísale al administrador.'
          : 'No se pudo crear la cuenta. Intenta otra vez.',
      }
    }
    perfil = { id: data.user.id, nombre }
    // Creada por un líder/pastor: queda ACTIVA de inmediato (las cuentas autoregistradas quedan pendientes)
    const { error: errP } = await admin.from('perfiles').upsert(
      { id: data.user.id, email, nombre, telefono: telefono || null, activo: true },
      { onConflict: 'id' }
    )
    if (errP) return { error: 'La cuenta se creó, pero no se pudo activar el perfil. Avísale al administrador.' }
  }

  // La membresía se inserta con la sesión del usuario: RLS vuelve a validar los permisos
  const { error: errM } = await sesion.supabase
    .from('miembros_ministerio')
    .insert({ perfil_id: perfil.id, ministerio_id: ministerioId, es_lider: esLider })

  if (errM) {
    if (errM.code === '23505') return { error: `${perfil.nombre || nombre} ya pertenece a ese ministerio.` }
    if (errM.code === '42501') return { error: 'No tienes permiso para agregar a esta persona.' }
    return { error: 'No se pudo agregar al ministerio. Intenta otra vez.' }
  }

  revalidatePath('/ministerios')
  return {
    ok: true,
    n: Date.now(),
    clave,
    email,
    mensaje: clave
      ? `Listo: creamos la cuenta de ${nombre} y la sumamos al ministerio${esLider ? ' como líder' : ''}.`
      : `${perfil.nombre || nombre} ya tenía cuenta; la sumamos al ministerio${esLider ? ' como líder' : ''}.`,
  }
}
