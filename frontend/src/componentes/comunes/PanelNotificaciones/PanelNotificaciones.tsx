import { useNotificacion } from '../../../hooks/useNotificacion'
import estilos from './PanelNotificaciones.module.css'

export function PanelNotificaciones() {
  const { notificaciones, eliminarNotificacion } = useNotificacion()

  if (notificaciones.length === 0) return null

  return (
    <div className={estilos.panel} role="region" aria-label="Notificaciones" aria-live="polite">
      {notificaciones.map((notif) => (
        <div
          key={notif.id}
          className={`${estilos.notificacion} ${estilos[notif.tipo]}`}
          role="alert"
        >
          <span className={estilos.mensaje}>{notif.mensaje}</span>
          <button
            type="button"
            className={estilos.botonCerrar}
            onClick={() => eliminarNotificacion(notif.id)}
            aria-label="Cerrar notificación"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}
