/* eslint-disable @next/next/no-img-element */
export default function Marca({ grande = false }) {
  const tam = grande ? 72 : 36
  return (
    <div className={`marca ${grande ? 'marca-grande' : ''}`}>
      <img src="/logo-tac.jpg" alt="The Awakening Church" width={tam} height={tam} className="marca-logo" />
      <p className="marca-texto">Mi Servicio <span>Ministerios</span></p>
    </div>
  )
}
