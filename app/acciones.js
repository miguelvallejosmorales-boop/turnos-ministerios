'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

function traducir(msg = '') {
  if (msg.includes('Invalid login credentials')) return 'Correo o contraseña incorrectos.'
  if (msg.includes('Email not confirmed')) return 'Primero confirma tu correo con el enlace que te enviamos.'
  if (msg.toLowerCase().includes('password should be')) return 'La contraseña debe tener al menos 6 caracteres.'
  if (msg.includes('already registered')) return 'Ese correo ya tiene una cuenta.'
  if (msg.toLowerCase().includes('rate limit')) return 'Demasiados intentos. Espera unos minutos.'
  return msg || 'Algo salió mal. Intenta otra vez.'
}

async function origen() {
  const h = await headers()
  return h.get('origin') ?? process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
}

const q = (s) => encodeURIComponent(s)

export async function iniciarSesion(formData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
  })
  if (error) redirect(`/login?error=${q(traducir(error.message))}`)
  redirect('/')
}

export async function registrarse(formData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
    options: {
      data: { nombre: String(formData.get('nombre') ?? '').trim() },
      emailRedirectTo: `${await origen()}/auth/callback`,
    },
  })
  if (error) redirect(`/registro?error=${q(traducir(error.message))}`)
  redirect(`/login?mensaje=${q('Te enviamos un correo para confirmar tu cuenta.')}`)
}

export async function recuperarClave(formData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(String(formData.get('email') ?? '').trim(), {
    redirectTo: `${await origen()}/auth/callback?next=/nueva-clave`,
  })
  if (error) redirect(`/recuperar?error=${q(traducir(error.message))}`)
  redirect(`/login?mensaje=${q('Si el correo existe, te llegará un enlace para crear una nueva contraseña.')}`)
}

export async function nuevaClave(formData) {
  const password = String(formData.get('password') ?? '')
  if (password !== String(formData.get('confirmar') ?? '')) {
    redirect(`/nueva-clave?error=${q('Las contraseñas no coinciden.')}`)
  }
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) redirect(`/nueva-clave?error=${q(traducir(error.message))}`)
  redirect(`/?mensaje=${q('Contraseña actualizada.')}`)
}

export async function cerrarSesion() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}

export async function responderTurno(formData) {
  const supabase = await createClient()
  const estado = String(formData.get('estado') ?? '')
  const comentario = String(formData.get('comentario') ?? '').trim()
  const { error } = await supabase.rpc('responder_turno', {
    p_asignacion: Number(formData.get('id')),
    p_estado: estado,
    p_comentario: comentario || null,
  })
  if (error) redirect(`/?error=${q(traducir(error.message))}`)
  revalidatePath('/')
  const textos = { confirmado: 'Confirmado. ¡Gracias por servir!', rechazado: 'Avisamos a tu líder que no puedes.', cambio_solicitado: 'Solicitud de cambio enviada.' }
  redirect(`/?mensaje=${q(textos[estado] ?? 'Listo.')}`)
}
