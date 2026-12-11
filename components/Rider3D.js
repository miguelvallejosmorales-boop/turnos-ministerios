'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import './rider3d.css'

const B = (x, z, w, d, h, c, y = 0) => ({ x, z, w, d, h, c, y })
const CATS = ['Sala', 'Escenario', 'Instrumentos', 'Audio']
const STORAGE = 'rider-tac-v1'

const chairs = []
for (let r = 0; r < 6; r++) {
  const z = 0.9 + r * 0.9
  chairs.push(B(-3.6, z, 5.6, 0.5, 0.85, '#55585e'), B(3.6, z, 5.6, 0.5, 0.85, '#55585e'))
}

const BASE = [
  { id: 'scr', cat: 'Sala', name: 'Pantalla de proyección (fondo)', qty: 1, b: [B(0, -7.45, 5, 0.06, 2.6, '#f2f2f2', 1.2), B(0, -7.45, 5.2, 0.1, 0.1, '#333333', 3.8)] },
  { id: 'proy', cat: 'Sala', name: 'Proyector en cielo', qty: 1, b: [B(0, 1.5, 0.5, 0.4, 0.25, '#2a2a2a', 3.4)] },
  { id: 'sil', cat: 'Sala', name: 'Sillas público', qty: 120, b: chairs, noLabel: true },
  { id: 'esc', cat: 'Escenario', name: 'Tarima escenario 6×2,4 m (h 40 cm)', qty: 1, b: [B(0, -2.2, 6, 2.4, 0.4, '#9aa3ab')] },
  { id: 'rbat', cat: 'Escenario', name: 'Tarima batería 2,4×2,2 m (h 30 cm)', qty: 1, b: [B(1.8, -5.2, 2.4, 2.2, 0.3, '#5b5f66')] },
  { id: 'bat', cat: 'Instrumentos', name: 'Batería acústica', qty: 1, b: [B(1.8, -5.1, 1.4, 1, 0.7, '#1f2a44', 0.3), B(1.8, -5.4, 1.9, 0.12, 0.05, '#c9a227', 1.3)] },
  { id: 'pia', cat: 'Instrumentos', name: 'Piano vertical', qty: 1, b: [B(-4, -6.7, 1.5, 0.6, 1.3, '#111111')] },
  { id: 'tec', cat: 'Instrumentos', name: 'Teclado con soporte', qty: 1, b: [B(-1.8, -5.3, 1.3, 0.4, 0.9, '#2b2b2b')] },
  { id: 'agt', cat: 'Instrumentos', name: 'Amplificador guitarra eléctrica', qty: 1, b: [B(4.2, -5.9, 0.7, 0.35, 0.6, '#4a321c')] },
  { id: 'abj', cat: 'Instrumentos', name: 'Amplificador bajo', qty: 1, b: [B(5.3, -5.6, 0.6, 0.5, 1.1, '#222222')] },
  { id: 'gac', cat: 'Instrumentos', name: 'Guitarra acústica (pedestal)', qty: 1, b: [B(3.4, -4.4, 0.35, 0.3, 1, '#8a5a2b')] },
  { id: 'pa', cat: 'Audio', name: 'PA principal L/R en pedestal', qty: 2, b: [B(-4.2, -1.3, 0.5, 0.45, 0.9, '#111111', 2), B(4.2, -1.3, 0.5, 0.45, 0.9, '#111111', 2), B(-4.2, -1.3, 0.06, 0.06, 1.4, '#777777', 0.6), B(4.2, -1.3, 0.06, 0.06, 1.4, '#777777', 0.6)] },
  { id: 'sub', cat: 'Audio', name: 'Subwoofers', qty: 2, b: [B(-4.2, -1.3, 0.7, 0.7, 0.6, '#151515'), B(4.2, -1.3, 0.7, 0.7, 0.6, '#151515')] },
  { id: 'mon', cat: 'Audio', name: 'Monitores de piso (wedge)', qty: 4, b: [-2.1, -0.7, 0.7, 2.1].map((x) => B(x, -1.3, 0.55, 0.4, 0.35, '#1a1a1a', 0.4)) },
  { id: 'mic', cat: 'Audio', name: 'Micrófonos vocales + pedestal', qty: 4, b: [-2.1, -0.7, 0.7, 2.1].map((x) => B(x, -2.2, 0.08, 0.08, 1.5, '#888888', 0.4)) },
  { id: 'ina', cat: 'Audio', name: 'Micrófonos inalámbricos (predicación)', qty: 2, b: [] },
  { id: 'mbt', cat: 'Audio', name: 'Set micrófonos batería', qty: 7, b: [] },
  { id: 'di', cat: 'Audio', name: 'Cajas DI (teclado, acústica, bajo)', qty: 4, b: [] },
  { id: 'sb', cat: 'Audio', name: 'Stage box / multipar', qty: 1, b: [B(0.6, -4.2, 0.5, 0.3, 0.35, '#2e4a7a')] },
  { id: 'foh', cat: 'Audio', name: 'Consola FOH + mesa', qty: 1, b: [B(0, 6.2, 1.8, 0.8, 0.75, '#6b4f35'), B(0, 6.2, 1.1, 0.6, 0.15, '#222222', 0.75)] },
  { id: 'cab', cat: 'Audio', name: 'Cables XLR / plug (juego)', qty: 24, b: [] },
].map((i) => ({ ...i, on: true }))

const WALL = [B(0, -7.6, 11, 0.15, 3.9, '#c9c9c9')]
const FLOOR = [[-5.5, -7.5], [5.5, -7.5], [8, -5], [8, 5], [5.5, 7.5], [-5.5, 7.5], [-8, 5], [-8, -5]]
const ZONAS = { esc: [-2.6, -2.9, 0.4], ban: [-0.3, -6.3, 0], sala: [-7, 3, 0], foh: [1.4, 6.2, 0] }
const VISTAS = { pub: [Math.PI, 0.5, 21], top: [Math.PI, 1.45, 24], lat: [Math.PI * 1.5, 0.35, 22] }
const CARAS = [[[3, 2, 6, 7], 1.08], [[0, 1, 2, 3], 0.8], [[4, 5, 6, 7], 0.8], [[0, 4, 7, 3], 0.65], [[1, 5, 6, 2], 0.65]]
const MAX_CUSTOM = 30

function sombra(hex, k) {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.min(255, (((n >> 16) & 255) * k) | 0)
  const g = Math.min(255, (((n >> 8) & 255) * k) | 0)
  const b = Math.min(255, ((n & 255) * k) | 0)
  return `rgb(${r},${g},${b})`
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

function cargar() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE) ?? 'null')
    if (!s) return BASE
    const base = BASE.map((i) => {
      const g = s.base?.[i.id]
      return g ? { ...i, on: Boolean(g.on), qty: clamp(Number(g.qty) || 0, 0, 99) } : i
    })
    const extra = (s.custom ?? []).slice(0, MAX_CUSTOM).map((c, n) => {
      const z = ZONAS[c.zona] ?? ZONAS.esc
      return {
        id: `c${n}`, cat: CATS.includes(c.cat) ? c.cat : 'Audio', name: String(c.name).slice(0, 50),
        zona: c.zona, qty: clamp(Number(c.qty) || 1, 0, 99), on: c.on !== false, custom: true,
        b: [B(z[0] + (n % 8) * 0.65, z[1], 0.5, 0.5, 0.5, '#e07a2e', z[2])],
      }
    })
    return [...base, ...extra]
  } catch {
    return BASE
  }
}

function guardar(items) {
  try {
    const base = {}
    items.filter((i) => !i.custom).forEach((i) => { base[i.id] = { on: i.on, qty: i.qty } })
    const custom = items.filter((i) => i.custom).map(({ name, cat, zona, qty, on }) => ({ name, cat, zona, qty, on }))
    localStorage.setItem(STORAGE, JSON.stringify({ base, custom }))
  } catch { /* sin almacenamiento: se ignora */ }
}

export default function Rider3D() {
  const canvasRef = useRef(null)
  const cam = useRef({ yaw: Math.PI, pitch: 0.5, dist: 21, W: 600, H: 380 })
  const [items, setItems] = useState(BASE)
  const [listo, setListo] = useState(false)
  const [etiquetas, setEtiquetas] = useState(true)
  const [vista, setVista] = useState('pub')
  const [nuevo, setNuevo] = useState({ name: '', cat: 'Audio', zona: 'esc', qty: 1 })
  const [msg, setMsg] = useState('')
  const itemsRef = useRef(items)
  const etiqRef = useRef(etiquetas)
  itemsRef.current = items
  etiqRef.current = etiquetas

  const draw = () => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    const c = cam.current
    const { W, H } = c
    const P = (px, py, pz) => {
      const x = px, y = py - 0.8, z = pz + 1
      const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw)
      const x1 = x * cy - z * sy, z1 = x * sy + z * cy
      const cp = Math.cos(c.pitch), sp = Math.sin(c.pitch)
      const y1 = y * cp + z1 * sp, z2 = -y * sp + z1 * cp
      const zc = z2 + c.dist, f = (W * 0.95) / Math.max(zc, 0.01)
      return [W / 2 + x1 * f, H / 2 - y1 * f, zc]
    }
    ctx.fillStyle = '#eef0f2'
    ctx.fillRect(0, 0, W, H)

    const fp = FLOOR.map(([x, z]) => P(x, 0, z))
    if (fp.every((p) => p[2] > 0.2)) {
      ctx.beginPath()
      fp.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])))
      ctx.closePath()
      ctx.fillStyle = '#dcbf90'
      ctx.fill()
      ctx.strokeStyle = '#b89c6e'
      ctx.stroke()
    }

    const caras = []
    const agregar = (b) => {
      const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, y0 = b.y, y1 = b.y + b.h, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2
      const v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]].map((p) => P(...p))
      if (v.some((p) => p[2] < 0.2)) return
      CARAS.forEach(([ix, k]) => {
        const pts = ix.map((i) => v[i])
        caras.push({ pts, d: pts.reduce((s, p) => s + p[2], 0) / 4, c: sombra(b.c, k) })
      })
    }
    WALL.forEach(agregar)
    itemsRef.current.forEach((it) => { if (it.on) it.b.forEach(agregar) })
    caras.sort((a, b) => b.d - a.d)
    ctx.lineWidth = 0.6
    ctx.strokeStyle = 'rgba(0,0,0,.35)'
    for (const f of caras) {
      ctx.beginPath()
      f.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])))
      ctx.closePath()
      ctx.fillStyle = f.c
      ctx.fill()
      ctx.stroke()
    }

    if (etiqRef.current) {
      ctx.font = '11px system-ui, sans-serif'
      ctx.textAlign = 'center'
      itemsRef.current.forEach((it) => {
        if (!it.on || !it.b.length || it.noLabel) return
        const b = it.b[0]
        const p = P(b.x, b.y + b.h + 0.25, b.z)
        if (p[2] < 0.2) return
        const t = it.custom ? it.name : it.name.split(' (')[0].split(' +')[0]
        const w = ctx.measureText(t).width + 8
        ctx.fillStyle = 'rgba(255,255,255,.88)'
        ctx.fillRect(p[0] - w / 2, p[1] - 14, w, 15)
        ctx.fillStyle = '#222'
        ctx.fillText(t, p[0], p[1] - 3)
      })
    }
  }

  // Carga lo guardado en este navegador
  useEffect(() => { setItems(cargar()); setListo(true) }, [])
  useEffect(() => { if (listo) guardar(items) }, [items, listo])
  useEffect(() => { draw() }, [items, etiquetas])

  // Tamaño, arrastre y zoom
  useEffect(() => {
    const cv = canvasRef.current
    const c = cam.current
    const tam = () => {
      const w = Math.max(260, cv.parentElement.clientWidth - 24)
      const h = Math.round(clamp(w * 0.62, 240, 520))
      const dpr = window.devicePixelRatio || 1
      cv.width = w * dpr
      cv.height = h * dpr
      cv.style.height = `${h}px`
      c.W = w
      c.H = h
      cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }
    let arrastre = null
    const down = (e) => { arrastre = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); cv.style.cursor = 'grabbing' }
    const move = (e) => {
      if (!arrastre) return
      const dx = e.clientX - arrastre[0], dy = e.clientY - arrastre[1]
      arrastre = [e.clientX, e.clientY]
      c.yaw -= dx * 0.008
      c.pitch = clamp(c.pitch + dy * 0.006, 0.05, 1.5)
      draw()
    }
    const up = () => { arrastre = null; cv.style.cursor = 'grab' }
    const wheel = (e) => { e.preventDefault(); c.dist = clamp(c.dist * (e.deltaY > 0 ? 1.08 : 0.92), 8, 40); draw() }
    cv.addEventListener('pointerdown', down)
    cv.addEventListener('pointermove', move)
    cv.addEventListener('pointerup', up)
    cv.addEventListener('pointercancel', up)
    cv.addEventListener('wheel', wheel, { passive: false })
    const ro = new ResizeObserver(tam)
    ro.observe(cv.parentElement)
    tam()
    return () => {
      ro.disconnect()
      cv.removeEventListener('pointerdown', down)
      cv.removeEventListener('pointermove', move)
      cv.removeEventListener('pointerup', up)
      cv.removeEventListener('pointercancel', up)
      cv.removeEventListener('wheel', wheel)
    }
  }, [])

  const cambiarVista = (v) => {
    const [yaw, pitch, dist] = VISTAS[v]
    Object.assign(cam.current, { yaw, pitch, dist })
    setVista(v)
    draw()
  }
  const zoom = (k) => { cam.current.dist = clamp(cam.current.dist * k, 8, 40); draw() }
  const actualizar = (id, cambios) => setItems((prev) => prev.map((i) => (i.id === id ? { ...i, ...cambios } : i)))

  const agregarEquipo = (e) => {
    e.preventDefault()
    const name = nuevo.name.trim().slice(0, 50)
    if (!name) return setMsg('Escribe el nombre del equipo.')
    const custom = items.filter((i) => i.custom)
    if (custom.length >= MAX_CUSTOM) return setMsg(`Máximo ${MAX_CUSTOM} equipos agregados.`)
    const n = custom.length
    const z = ZONAS[nuevo.zona] ?? ZONAS.esc
    const qty = clamp(parseInt(nuevo.qty, 10) || 1, 1, 99)
    setItems((prev) => [...prev, {
      id: `c${Date.now()}`, cat: nuevo.cat, name, zona: nuevo.zona, qty, on: true, custom: true,
      b: [B(z[0] + (n % 8) * 0.65, z[1], 0.5, 0.5, 0.5, '#e07a2e', z[2])],
    }])
    setNuevo({ ...nuevo, name: '', qty: 1 })
    setMsg(`Agregado: ${name} (cubo naranjo en 3D).`)
  }

  const restablecer = () => {
    if (!window.confirm('¿Volver al rider base? Se perderán los cambios guardados en este navegador.')) return
    setItems(BASE)
    setMsg('Rider restablecido.')
  }

  const texto = useMemo(() => {
    let t = 'RIDER TÉCNICO – The Awakening Church\nDisposición: pantalla (fondo) → instrumentos → escenario → público → FOH\n'
    CATS.forEach((c) => {
      const g = items.filter((i) => i.cat === c && i.on && i.qty > 0)
      if (!g.length) return
      t += `\n${c.toUpperCase()}\n`
      g.forEach((i) => { t += `- ${i.qty} × ${i.name}\n` })
    })
    return t
  }, [items])

  const copiar = async () => {
    try { await navigator.clipboard.writeText(texto); setMsg('Rider copiado.') }
    catch { setMsg('No se pudo copiar; selecciona el texto manualmente.') }
  }

  return (
    <>
      <div className="rd-grid">
        <div className="panel rd-card">
          <canvas ref={canvasRef} className="rd-canvas" aria-label="Vista 3D del escenario" />
          <div className="rd-bar">
            {[['pub', 'Vista público'], ['top', 'Superior'], ['lat', 'Lateral']].map(([v, t]) => (
              <button key={v} type="button" className={`btn btn-chico${vista === v ? ' btn-primario' : ''}`} onClick={() => cambiarVista(v)}>{t}</button>
            ))}
            <button type="button" className="btn btn-chico" onClick={() => zoom(0.88)} aria-label="Acercar">＋</button>
            <button type="button" className="btn btn-chico" onClick={() => zoom(1.12)} aria-label="Alejar">－</button>
            <label className="rd-chk"><input type="checkbox" checked={etiquetas} onChange={(e) => setEtiquetas(e.target.checked)} /> Etiquetas</label>
          </div>
        </div>

        <div className="panel rd-card">
          <div className="rd-lista">
            {CATS.map((c) => {
              const g = items.filter((i) => i.cat === c)
              if (!g.length) return null
              return (
                <div key={c}>
                  <div className="rd-cat">{c}</div>
                  {g.map((it) => (
                    <div key={it.id} className="rd-fila">
                      <label>
                        <input type="checkbox" checked={it.on} onChange={(e) => actualizar(it.id, { on: e.target.checked })} />
                        <span>{it.name}{it.b.length ? '' : ' · (solo rider)'}</span>
                      </label>
                      <input type="number" min="0" max="99" value={it.qty} aria-label={`Cantidad de ${it.name}`}
                        onChange={(e) => actualizar(it.id, { qty: clamp(parseInt(e.target.value, 10) || 0, 0, 99) })} />
                      {it.custom && (
                        <button type="button" className="rd-quitar" aria-label={`Quitar ${it.name}`}
                          onClick={() => setItems((prev) => prev.filter((i) => i.id !== it.id))}>×</button>
                      )}
                    </div>
                  ))}
                </div>
              )
            })}
          </div>

          <div className="rd-cat">Agregar equipo</div>
          <form className="rd-add" onSubmit={agregarEquipo}>
            <input className="rd-full" type="text" maxLength={50} placeholder="Ej.: In-ear, pedalboard, monitor extra"
              value={nuevo.name} onChange={(e) => setNuevo({ ...nuevo, name: e.target.value })} aria-label="Nombre del equipo" />
            <select value={nuevo.cat} onChange={(e) => setNuevo({ ...nuevo, cat: e.target.value })} aria-label="Categoría">
              {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={nuevo.zona} onChange={(e) => setNuevo({ ...nuevo, zona: e.target.value })} aria-label="Ubicación">
              <option value="esc">En escenario</option>
              <option value="ban">Zona banda</option>
              <option value="sala">Sala</option>
              <option value="foh">Junto a FOH</option>
            </select>
            <input type="number" min="1" max="99" value={nuevo.qty} aria-label="Cantidad"
              onChange={(e) => setNuevo({ ...nuevo, qty: e.target.value })} />
            <button type="submit" className="btn btn-primario">Agregar</button>
          </form>
          <div className="rd-msg" aria-live="polite">{msg}</div>
        </div>
      </div>

      <div className="panel rd-card" style={{ marginTop: 12 }}>
        <div className="fila-sup">
          <strong>Rider (texto)</strong>
          <div className="rd-bar" style={{ marginTop: 0 }}>
            <button type="button" className="btn btn-chico btn-primario" onClick={copiar}>Copiar</button>
            <button type="button" className="btn btn-chico" onClick={restablecer}>Restablecer</button>
          </div>
        </div>
        <textarea className="rd-texto" readOnly value={texto} aria-label="Rider en texto" />
      </div>
    </>
  )
}
