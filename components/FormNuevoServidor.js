'use client'

import { useActionState } from 'react'
import { crearServidor } from '@/app/servidores-acciones'

export default function FormNuevoServidor({ ministerios, ministerioInicial, puedeLider }) {
  const [estado, accion, enviando] = useActionState(crearServidor, null)

  return (
    <>
      {estado?.error && <p className="aviso aviso-error" role="alert">{estado.error}</p>}
      {estado?.ok && (
        <div className="aviso aviso-ok" role="status">
          <p>{estado.mensaje}</p>
          {estado.clave && (
            <p style={{ marginTop: 8 }}>
              Correo: <strong>{estado.email}</strong><br />
              Contraseña temporal: <strong className="mono">{estado.clave}</strong><br />
              Compártela por WhatsApp. Luego podrá cambiarla con “Olvidé mi contraseña”. No se volverá a mostrar.
            </p>
          )}
        </div>
      )}

      <form action={accion} className="panel formulario" key={estado?.ok ? estado.n : 'form'}>
        <label className="campo"><span>Nombre y apellido</span>
          <input name="nombre" autoComplete="off" required />
        </label>
        <div className="dos-col">
          <label className="campo"><span>Correo</span>
            <input name="email" type="email" autoComplete="off" required />
          </label>
          <label className="campo"><span>Teléfono (opcional)</span>
            <input name="telefono" type="tel" placeholder="+56 9 ..." />
          </label>
        </div>
        <div className="dos-col">
          <label className="campo"><span>Ministerio</span>
            <select name="ministerio_id" defaultValue={ministerioInicial ?? ministerios[0]?.id} required>
              {ministerios.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
          </label>
          {puedeLider ? (
            <label className="campo"><span>Se suma como</span>
              <select name="es_lider" defaultValue="false">
                <option value="false">Servidor</option>
                <option value="true">Líder</option>
              </select>
            </label>
          ) : (
            <input type="hidden" name="es_lider" value="false" />
          )}
        </div>
        <button className="btn btn-primario" type="submit" disabled={enviando}>
          {enviando ? 'Agregando…' : 'Agregar al ministerio'}
        </button>
      </form>
    </>
  )
}
