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
