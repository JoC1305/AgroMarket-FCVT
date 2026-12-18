import type { ChangeEvent } from 'react'
import estilos from './FiltroPeriodo.module.css'

export type PeriodoFiltro = 'todo' | 'dia' | 'semana' | 'mes' | 'anio' | 'rango'

export interface EstadoFiltroPeriodo {
  periodo:    PeriodoFiltro
  fechaDesde: string   // Formato: AAAA-MM-DD
  fechaHasta: string   // Formato: AAAA-MM-DD
}

interface FiltroPeriodoProps {
  estado:             EstadoFiltroPeriodo
  onChange:           (nuevoEstado: EstadoFiltroPeriodo) => void
  /** Etiqueta del campo fecha de referencia. Default: "Fecha" */
  etiquetaFecha?:     string
  /** Muestra la opción "Todo" (sin filtrar por fecha) */
  permitirTodo?:      boolean
}

const opciones: Array<{ valor: PeriodoFiltro; etiqueta: string }> = [
  { valor: 'todo',   etiqueta: 'Todo'            },
  { valor: 'dia',    etiqueta: 'Día'             },
  { valor: 'semana', etiqueta: 'Semana'          },
  { valor: 'mes',    etiqueta: 'Mes'             },
  { valor: 'anio',   etiqueta: 'Año'             },
  { valor: 'rango',  etiqueta: 'Rango de fechas' },
]

export function FiltroPeriodo({ estado, onChange, etiquetaFecha = 'Fecha', permitirTodo = false }: FiltroPeriodoProps) {
  function setPeriodo(periodo: PeriodoFiltro) {
    // Un rango recién elegido empieza el primer día del mes, no en un solo día
    if (periodo === 'rango' && estado.fechaDesde === estado.fechaHasta && estado.fechaDesde) {
      onChange({ ...estado, periodo, fechaDesde: `${estado.fechaDesde.slice(0, 7)}-01` })
      return
    }
    onChange({ ...estado, periodo })
  }

  function setFechaDesde(fechaDesde: string) {
    onChange({ ...estado, fechaDesde })
  }

  function setFechaHasta(fechaHasta: string) {
    onChange({ ...estado, fechaHasta })
  }

  return (
    <div className={estilos.contenedor}>
      <label className={estilos.campo}>
        <span>Período</span>
        <select
          value={estado.periodo}
          onChange={(e: ChangeEvent<HTMLSelectElement>) => setPeriodo(e.target.value as PeriodoFiltro)}
        >
          {opciones.filter(op => permitirTodo || op.valor !== 'todo').map(op => (
            <option key={op.valor} value={op.valor}>{op.etiqueta}</option>
          ))}
        </select>
      </label>

      {estado.periodo === 'rango' ? (
        <>
          <label className={estilos.campo}>
            <span>Desde</span>
            <input
              type="date"
              value={estado.fechaDesde}
              onChange={e => setFechaDesde(e.target.value)}
            />
          </label>
          <label className={estilos.campo}>
            <span>Hasta</span>
            <input
              type="date"
              value={estado.fechaHasta}
              onChange={e => setFechaHasta(e.target.value)}
            />
          </label>
        </>
      ) : estado.periodo === 'todo' ? null : (
        <label className={estilos.campo}>
          <span>{etiquetaFecha}</span>
          <input
            type="date"
            value={estado.fechaDesde}
            onChange={e => setFechaDesde(e.target.value)}
          />
        </label>
      )}
    </div>
  )
}
