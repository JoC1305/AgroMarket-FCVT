import { Navigate } from 'react-router-dom'
import { RUTAS } from '../../../../constantes/rutas'

// El detalle se muestra en una ventana modal dentro del listado; esta ruta redirige allí.
export function DetalleVenta() {
  return <Navigate to={RUTAS.ventas} replace />
}
