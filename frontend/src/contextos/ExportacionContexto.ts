import { createContext } from 'react'

/**
 * Cuando vale true, las tablas paginadas muestran todas sus filas.
 * Se activa por un instante al exportar o imprimir un reporte, para que salgan todos los registros
 * y no solo los de la página visible.
 */
export const MostrarTodoContexto = createContext(false)
