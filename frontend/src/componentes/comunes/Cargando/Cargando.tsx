import estilos from './Cargando.module.css'

interface CargandoProps {
  mensaje?: string
}

export function Cargando({ mensaje = 'Cargando...' }: CargandoProps) {
  return (
    <div className={estilos.contenedor} role="status" aria-label={mensaje}>
      <div className={estilos.spinner} aria-hidden="true" />
      <span className={estilos.mensaje}>{mensaje}</span>
    </div>
  )
}
