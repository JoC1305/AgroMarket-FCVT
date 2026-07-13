import { useContext } from 'react'
import { NotificacionContexto } from '../contextos/NotificacionContexto'

export function useNotificacion() {
  const contexto = useContext(NotificacionContexto)
  if (!contexto) {
    throw new Error('useNotificacion debe usarse dentro de <NotificacionProveedor>')
  }
  return contexto
}
