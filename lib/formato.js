const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function partes(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m, d, dt: new Date(Date.UTC(y, m - 1, d)) }
}

export function hoyChile() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Santiago' }).format(new Date())
}

export function fechaLarga(iso) {
  const { m, d, dt } = partes(iso)
  return `${DIAS[dt.getUTCDay()]} ${d} ${MESES[m - 1]}`
}

export function fechaCorta(iso) {
  const { m, d, dt } = partes(iso)
  return `${DIAS[dt.getUTCDay()].slice(0, 3)} ${String(d).padStart(2, '0')} ${MESES[m - 1]}`
}

export function hora(t) {
  return t ? t.slice(0, 5) : '—'
}

export function diasHasta(iso) {
  const diff = Math.round((partes(iso).dt - partes(hoyChile()).dt) / 86400000)
  if (diff <= 0) return 'hoy'
  if (diff === 1) return 'mañana'
  return `en ${diff} días`
}

export function sumarDias(iso, dias) {
  const { dt } = partes(iso)
  dt.setUTCDate(dt.getUTCDate() + dias)
  return dt.toISOString().slice(0, 10)
}

export function nombrePersona(p) {
  return p?.nombre || p?.email || 'Sin nombre'
}

export function resumenEstados(lista) {
  const c = { confirmado: 0, pendiente: 0, cambio_solicitado: 0, rechazado: 0 }
  lista.forEach((a) => { c[a.estado] = (c[a.estado] ?? 0) + 1 })
  const t = []
  if (c.confirmado) t.push(`${c.confirmado} confirmado${c.confirmado > 1 ? 's' : ''}`)
  if (c.pendiente) t.push(`${c.pendiente} pendiente${c.pendiente > 1 ? 's' : ''}`)
  if (c.cambio_solicitado) t.push(`${c.cambio_solicitado} pide${c.cambio_solicitado > 1 ? 'n' : ''} cambio`)
  if (c.rechazado) t.push(`${c.rechazado} no asiste${c.rechazado > 1 ? 'n' : ''}`)
  return t.join(' · ') || 'Sin servidores asignados'
}

export const ROLES = { servidor: 'Servidor', pastor: 'Pastor', admin: 'Administrador' }
