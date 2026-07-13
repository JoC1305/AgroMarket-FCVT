// Tipos compartidos por toda la aplicación

export interface Paginacion {
  pagina: number
  tamanoPagina: number
  total: number
}

export interface ResultadoPaginado<T> {
  datos: T[]
  paginacion: Paginacion
}

// Estado de carga asíncrona — útil para manejar loading/error en hooks
export type EstadoCarga = 'inactivo' | 'cargando' | 'exitoso' | 'error'

// Envoltura genérica para respuestas de la API (a usar cuando conecte el backend)
export interface RespuestaApi<T> {
  datos: T
  mensaje?: string
  exitoso: boolean
}
