'use server'

import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

const MIN_CLAVE = 8
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function traducir(msg = '') {
  if (msg.includes('Invalid login credentials')) return 'Correo o contraseña incorrectos.'
  if (msg.includes('Email not confirmed')) return 'Primero confirma tu correo con el enlace que te enviamos.'
  if (msg.toLowerCase().includes('password should be')) return `La contraseña debe tener al menos ${MIN_CLAVE} caracteres.`
  if (msg.includes('already registered')) return 'Ese correo ya tiene una cuenta.'
  if (msg.toLowerCase().includes('rate limit')) return 'Demasiados intentos. Espera unos minutos.'
  return msg || 'Algo salió mal. Intenta otra vez.'
}

// Seguridad: la URL base viene de la configuración, no del header Origin (que lo controla quien envía)
async function origen() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, '')
  const h = await headers()
  return h.get('origin') ?? 'http://localhost:3000'
}

const q = (s) => encodeURIComponent(s)
const txt = (fd, k, max) => String(fd.get(k) ?? '').trim().slice(0, max)

export async function iniciarSesion(formData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({
    email: txt(formData, 'email', 120),
    password: String(formData.get('password') ?? '').slice(0, 72),
  })
  if (error) redirect(`/login?error=${q(traducir(error.message))}`)
  redirect('/')
}

export async function registrarse(formData) {
  const nombre = txt(formData, 'nombre', 80)
  const email = txt(formData, 'email', 120).toLowerCase()
  const password = String(formData.get('password') ?? '')

  if (nombre.length < 2) redirect(`/registro?error=${q('Escribe tu nombre y apellido.')}`)
  if (!EMAIL_RE.test(email)) redirect(`/registro?error=${q('Revisa el correo.')}`)
  if (password.length < MIN_CLAVE || password.length > 72) {
    redirect(`/registro?error=${q(`La contraseña debe tener entre ${MIN_CLAVE} y 72 caracteres.`)}`)
  }

  const supabase = await createClient()
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { nombre },
      emailRedirectTo: `${await origen()}/auth/callback`,
    },
  })
  if (error) redirect(`/registro?error=${q(traducir(error.message))}`)
  redirect(`/login?mensaje=${q('Te enviamos un correo para confirmar tu cuenta. Luego un pastor la aprobará.')}`)
}

export async function recuperarClave(formData) {
  const supabase = await createClient()
  const { error } = await supabase.auth.resetPasswordForEmail(txt(formData, 'email', 120), {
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
  if (password.length < MIN_CLAVE || password.length > 72) {
    redirect(`/nueva-clave?error=${q(`La contraseña debe tener entre ${MIN_CLAVE} y 72 caracteres.`)}`)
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

const ESTADOS = ['confirmado', 'rechazado', 'cambio_solicitado']

export async function responderTurno(formData) {
  const estado = String(formData.get('estado') ?? '').trim()
  const id = Number(formData.get('id'))

  if (!ESTADOS.includes(estado) || !Number.isSafeInteger(id) || id <= 0) {
    // Diagnóstico temporal: aparece en Vercel → Logs
    console.error('responderTurno datos recibidos:', JSON.stringify([...formData.keys()]), { estado, id: formData.get('id') })
    redirect(`/?error=${q('No se pudo registrar tu respuesta. Recarga la página e intenta otra vez.')}`)
  }

  const comentario = txt(formData, 'comentario', 300)
  const supabase = await createClient()
  const { error } = await supabase.rpc('responder_turno', {
    p_asignacion: id,
    p_estado: estado,
    p_comentario: comentario || null,
  })
  if (error) redirect(`/?error=${q(traducir(error.message))}`)
  revalidatePath('/')
  const textos = {
    confirmado: 'Confirmado. ¡Gracias por servir!',
    rechazado: 'Avisamos a tu líder que no puedes.',
    cambio_solicitado: 'Solicitud de cambio enviada.',
  }

  export async function confirmarTurno(formData) {
  formData.set('estado', 'confirmado')
  return responderTurno(formData)
}

export async function rechazarTurno(formData) {
  formData.set('estado', 'rechazado')
  return responderTurno(formData)
}

export async function pedirCambioTurno(formData) {
  formData.set('estado', 'cambio_solicitado')
  return responderTurno(formData)
}
  redirect(`/?mensaje=${q(textos[estado])}`)
}
