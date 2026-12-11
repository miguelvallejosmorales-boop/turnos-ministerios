'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const q = encodeURIComponent
const texto = (fd, k) => String(fd.get(k) ?? '').trim()

function mensajeError(error) {
  const m = error?.message ?? ''
  if (error?.code === '23505') return 'Ya existe un registro igual (por ejemplo, esa persona ya está asignada).'
  if (error?.code === '23503') return 'No se puede eliminar porque está en uso.'
  if (error?.code === '23514') return 'Revisa los horarios: el término debe ser posterior al inicio.'
  if (error?.code === '42501' || m.includes('row-level security')) return 'No tienes permiso para hacer esto.'
  return m || 'Algo salió mal. Intenta otra vez.'
}

function volver(ruta, error, ok) {
  if (error) redirect(`${ruta}?error=${q(mensajeError(error))}`)
  revalidatePath(ruta)
  redirect(`${ruta}?mensaje=${q(ok)}`)
}

// ---------- Servicios y asignaciones ----------
export async function crearServicio(fd) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data, error } = await supabase
    .from('servicios')
    .insert({
      titulo: texto(fd, 'titulo'),
      fecha: texto(fd, 'fecha'),
      hora_inicio: texto(fd, 'hora_inicio'),
      hora_fin: texto(fd, 'hora_fin'),
      notas: texto(fd, 'notas') || null,
      creado_por: user?.id,
    })
    .select('id')
    .single()
  if (error) redirect(`/servicios/nuevo?error=${q(mensajeError(error))}`)
  revalidatePath('/calendario')
  redirect(`/servicio/${data.id}?mensaje=${q('Servicio creado. Ahora asigna a los servidores.')}`)
}

export async function asignar(fd) {
  const sid = texto(fd, 'servicio_id')
  const [mid, fid] = texto(fd, 'combo').split(':')
  const supabase = await createClient()
  const { error } = await supabase.from('asignaciones').insert({
    servicio_id: Number(sid),
    ministerio_id: Number(mid),
    funcion_id: fid ? Number(fid) : null,
    perfil_id: texto(fd, 'perfil_id'),
    hora_llegada: texto(fd, 'hora_llegada') || null,
  })
  volver(`/servicio/${sid}`, error, 'Servidor asignado.')
}

export async function reemplazar(fd) {
  const sid = texto(fd, 'servicio_id')
  const supabase = await createClient()
  const { error } = await supabase
    .from('asignaciones')
    .update({ perfil_id: texto(fd, 'perfil_id'), estado: 'pendiente', comentario: null })
    .eq('id', Number(texto(fd, 'id')))
  volver(`/servicio/${sid}`, error, 'Servidor cambiado. Quedó pendiente de confirmar.')
}

export async function quitarAsignacion(fd) {
  const sid = texto(fd, 'servicio_id')
  const supabase = await createClient()
  const { error } = await supabase.from('asignaciones').delete().eq('id', Number(texto(fd, 'id')))
  volver(`/servicio/${sid}`, error, 'Asignación quitada.')
}

// ---------- Ministerios, funciones y miembros ----------
export async function crearMinisterio(fd) {
  const supabase = await createClient()
  const { error } = await supabase.from('ministerios').insert({ nombre: texto(fd, 'nombre') })
  volver('/ministerios', error, 'Ministerio creado.')
}

export async function agregarFuncion(fd) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('funciones')
    .insert({ ministerio_id: Number(texto(fd, 'ministerio_id')), nombre: texto(fd, 'nombre') })
  volver('/ministerios', error, 'Función agregada.')
}

export async function quitarFuncion(fd) {
  const supabase = await createClient()
  const { error } = await supabase.from('funciones').delete().eq('id', Number(texto(fd, 'id')))
  volver('/ministerios', error, 'Función eliminada.')
}

export async function agregarMiembro(fd) {
  const supabase = await createClient()
  const { error } = await supabase.from('miembros_ministerio').insert({
    perfil_id: texto(fd, 'perfil_id'),
    ministerio_id: Number(texto(fd, 'ministerio_id')),
    es_lider: texto(fd, 'es_lider') === 'true',
  })
  volver('/ministerios', error, 'Miembro agregado.')
}

export async function cambiarLider(fd) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('miembros_ministerio')
    .update({ es_lider: texto(fd, 'es_lider') === 'true' })
    .eq('perfil_id', texto(fd, 'perfil_id'))
    .eq('ministerio_id', Number(texto(fd, 'ministerio_id')))
  volver('/ministerios', error, 'Miembro actualizado.')
}

export async function quitarMiembro(fd) {
  const supabase = await createClient()
  const { error } = await supabase
    .from('miembros_ministerio')
    .delete()
    .eq('perfil_id', texto(fd, 'perfil_id'))
    .eq('ministerio_id', Number(texto(fd, 'ministerio_id')))
  volver('/ministerios', error, 'Miembro quitado del ministerio.')
}

// ---------- Administración ----------
export async function cambiarRol(fd) {
  const supabase = await createClient()
  const { error } = await supabase.rpc('cambiar_rol', {
    p_perfil: texto(fd, 'perfil_id'),
    p_rol: texto(fd, 'rol'),
    p_activo: texto(fd, 'activo') === 'true',
  })
  volver('/admin', error, 'Usuario actualizado.')
}
