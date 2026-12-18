import { Navigate } from 'react-router-dom'
import { RUTAS } from '../../../../constantes/rutas'

// El detalle se muestra en una ventana modal dentro del listado; esta ruta redirige allí.
export function DetalleCompra() {
  return <Navigate to={RUTAS.compras} replace />
}
