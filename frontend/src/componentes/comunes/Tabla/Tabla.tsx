import type { ReactNode } from 'react'
import { Cargando } from '../Cargando/Cargando'
import estilos from './Tabla.module.css'

// Definición de columna genérica
export interface ColumnaTabla<T> {
  encabezado: string
  clave: keyof T | string
  renderizar?: (fila: T) => ReactNode
  alineacion?: 'izquierda' | 'centro' | 'derecha'
}

interface TablaProps<T> {
  columnas: ColumnaTabla<T>[]
  datos: T[]
  claveFila: keyof T
  cargando?: boolean
  mensajeVacio?: string
}

export function Tabla<T>({
  columnas,
  datos,
  claveFila,
  cargando = false,
  mensajeVacio = 'No hay registros para mostrar.',
}: TablaProps<T>) {
  if (cargando) return <Cargando />

  return (
    <div className={estilos.contenedor}>
      <table className={estilos.tabla}>
        <thead>
          <tr>
            {columnas.map((col) => (
              <th
                key={String(col.clave)}
                className={`${estilos.encabezado} ${estilos[col.alineacion ?? 'izquierda']}`}
                scope="col"
              >
                {col.encabezado}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {datos.length === 0 ? (
            <tr>
              <td colSpan={columnas.length} className={estilos.vacio}>
                {mensajeVacio}
              </td>
            </tr>
          ) : (
            datos.map((fila) => (
              <tr key={String(fila[claveFila])} className={estilos.fila}>
                {columnas.map((col) => (
                  <td
                    key={String(col.clave)}
                    className={`${estilos.celda} ${estilos[col.alineacion ?? 'izquierda']}`}
                  >
                    {col.renderizar
                      ? col.renderizar(fila)
                      : String(fila[col.clave as keyof T] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
