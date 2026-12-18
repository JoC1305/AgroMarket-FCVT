import { useState, useMemo } from 'react'
import type { EstadoFiltroPeriodo, PeriodoFiltro } from '../componentes/comunes/FiltroPeriodo/FiltroPeriodo'

/* ------------------------------------------------------------------ */
/*  Helpers de fecha                                                   */
/* ------------------------------------------------------------------ */

/** Fecha local (no UTC) de un Date como string YYYY-MM-DD */
export function fechaLocalISO(fecha: Date): string {
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

/** Devuelve la fecha de hoy (hora local) como string YYYY-MM-DD */
export function hoyISO(): string {
  return fechaLocalISO(new Date())
}

/**
 * Fecha de referencia para las métricas "de hoy" y "del mes".
 * Antes devolvía la fecha más reciente de los datos de prueba; con datos reales de la API
 * la referencia es siempre la fecha actual. Se conserva la firma para no cambiar las pantallas.
 */
export function fechaReferenciaISO<T extends object>(
  _datos: T[],
  _campoFecha: keyof T | string = 'fecha',
): string {
  return hoyISO()
}

/** Calcula inicio y fin de semana (lunes-domingo) para una fecha dada */
function limitesSemanales(ref: Date): { inicio: Date; fin: Date } {
  const dia = ref.getDay()
  const offsetLunes = dia === 0 ? -6 : 1 - dia
  const inicio = new Date(ref)
  inicio.setDate(ref.getDate() + offsetLunes)
  inicio.setHours(0, 0, 0, 0)
  const fin = new Date(inicio)
  fin.setDate(inicio.getDate() + 6)
  fin.setHours(23, 59, 59, 999)
  return { inicio, fin }
}

/** Devuelve true si `fechaIso` cae dentro del período seleccionado */
export function estaEnPeriodo(
  fechaIso:   string,
  periodo:    PeriodoFiltro,
  fechaDesde: string,   // YYYY-MM-DD — fecha de referencia o inicio de rango
  fechaHasta: string,   // YYYY-MM-DD — solo para 'rango'
): boolean {
  const fecha = new Date(fechaIso)
  // Referencia: si hay fechaDesde usa esa, si no usa hoy
  const ref   = fechaDesde ? new Date(`${fechaDesde}T00:00:00`) : new Date()

  switch (periodo) {
    case 'todo':
      return true

    case 'dia':
      return fecha.toDateString() === ref.toDateString()

    case 'semana': {
      const { inicio, fin } = limitesSemanales(ref)
      return fecha >= inicio && fecha <= fin
    }

    case 'mes':
      return (
        fecha.getMonth()    === ref.getMonth() &&
        fecha.getFullYear() === ref.getFullYear()
      )

    case 'anio':
      return fecha.getFullYear() === ref.getFullYear()

    case 'rango': {
      const inicio = fechaDesde ? new Date(`${fechaDesde}T00:00:00`) : null
      const fin    = fechaHasta ? new Date(`${fechaHasta}T23:59:59`) : null
      return (!inicio || fecha >= inicio) && (!fin || fecha <= fin)
    }

    default:
      return true
  }
}

/* ------------------------------------------------------------------ */
/*  Hook                                                               */
/* ------------------------------------------------------------------ */

/**
 * Encapsula el estado del filtro de período y filtra automáticamente
 * los datos recibidos.
 *
 * @param datos    - Array de objetos con un campo de fecha
 * @param campoFecha - Clave del campo fecha en cada objeto (default: 'fecha')
 * @param periodoInicial - Período activo al montar (default: 'mes')
 *
 * @example
 * const { filtroEstado, setFiltroEstado, datosFiltrados } =
 *   useFiltroFecha(ventas, 'fecha', 'mes')
 */
export function useFiltroFecha<T extends object>(
  datos:           T[],
  campoFecha:      keyof T,
  periodoInicial:  PeriodoFiltro = 'mes',
) {
  // Usa la fecha más reciente de los datos como referencia inicial
  const fechaInicial = fechaReferenciaISO(datos as Record<string, unknown>[], campoFecha as string)

  const [filtroEstado, setFiltroEstado] = useState<EstadoFiltroPeriodo>({
    periodo:    periodoInicial,
    fechaDesde: fechaInicial,
    fechaHasta: fechaInicial,
  })

  const datosFiltrados = useMemo(() =>
    datos.filter(item => {
      const valor = (item as Record<string, unknown>)[campoFecha as string]
      if (typeof valor !== 'string') return true
      return estaEnPeriodo(
        valor,
        filtroEstado.periodo,
        filtroEstado.fechaDesde,
        filtroEstado.fechaHasta,
      )
    }),
    [datos, campoFecha, filtroEstado]
  )

  return { filtroEstado, setFiltroEstado, datosFiltrados }
}
