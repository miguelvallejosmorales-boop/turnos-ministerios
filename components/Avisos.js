export default function Avisos({ error, mensaje }) {
  return (
    <>
      {error && <p className="aviso aviso-error" role="alert">{error}</p>}
      {mensaje && <p className="aviso aviso-ok" role="status">{mensaje}</p>}
    </>
  )
}
