import { createContext, useState, useCallback, type ReactNode } from 'react'

export type TipoNotificacion = 'exito' | 'error' | 'advertencia' | 'informacion'

export interface Notificacion {
  id: string
  mensaje: string
  tipo: TipoNotificacion
}

interface NotificacionContextoValor {
  notificaciones: Notificacion[]
  mostrarNotificacion: (mensaje: string, tipo: TipoNotificacion) => void
  eliminarNotificacion: (id: string) => void
}

export const NotificacionContexto = createContext<NotificacionContextoValor | null>(null)

const DURACION_MS = 4000

interface NotificacionProveedorProps {
  children: ReactNode
}

export function NotificacionProveedor({ children }: NotificacionProveedorProps) {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([])

  const eliminarNotificacion = useCallback((id: string) => {
    setNotificaciones((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const mostrarNotificacion = useCallback(
    (mensaje: string, tipo: TipoNotificacion) => {
      const id = `notif-${Date.now()}`
      const nueva: Notificacion = { id, mensaje, tipo }
      setNotificaciones((prev) => [...prev, nueva])
      setTimeout(() => eliminarNotificacion(id), DURACION_MS)
    },
    [eliminarNotificacion]
  )

  return (
    <NotificacionContexto.Provider value={{ notificaciones, mostrarNotificacion, eliminarNotificacion }}>
      {children}
    </NotificacionContexto.Provider>
  )
}
