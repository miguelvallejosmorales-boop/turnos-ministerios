import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

// Datos del usuario y permisos para la interfaz (la seguridad real la aplica RLS)
export async function obtenerSesion() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: perfil }, { data: lideres }] = await Promise.all([
    supabase.from('perfiles').select('id, nombre, email, rol, activo').eq('id', user.id).maybeSingle(),
    supabase.from('miembros_ministerio').select('ministerio_id').eq('perfil_id', user.id).eq('es_lider', true),
  ])

  // Seguridad: solo es activo si la base lo dice explícitamente
  const activo = perfil?.activo === true
  if (!activo) redirect('/pendiente')

  const rol = perfil?.rol ?? 'servidor'
  const esAdmin = rol === 'admin'
  const esPastor = esAdmin || rol === 'pastor'
  const ministeriosLider = (lideres ?? []).map((l) => Number(l.ministerio_id))

  return {
    supabase,
    user,
    perfil,
    rol,
    esAdmin,
    esPastor,
    esLider: esPastor || ministeriosLider.length > 0,
    puedeGestionar: (ministerioId) => esPastor || ministeriosLider.includes(Number(ministerioId)),
  }
}
