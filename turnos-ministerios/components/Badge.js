const TEXTOS = {
  confirmado: 'Confirmado',
  pendiente: 'Pendiente',
  cambio_solicitado: 'Cambio solicitado',
  rechazado: 'No asiste',
}

export default function Badge({ estado }) {
  return <span className={`badge badge-${estado}`}>{TEXTOS[estado] ?? estado}</span>
}
