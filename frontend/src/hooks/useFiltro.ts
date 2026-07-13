import { useState, useMemo } from 'react'

type Criterios<T> = Partial<Record<keyof T, T[keyof T]>>

/**
 * Hook genérico para filtrado por campos exactos.
 * Se combina con useBusqueda para filtros + búsqueda simultáneos.
 */
export function useFiltro<T>(datos: T[]) {
  const [criterios, setCriterios] = useState<Criterios<T>>({})

  const resultados = useMemo(() => {
    const claves = Object.keys(criterios) as (keyof T)[]
    if (claves.length === 0) return datos

    return datos.filter((item) =>
      claves.every((clave) => {
        const valorFiltro = criterios[clave]
        if (valorFiltro === undefined || valorFiltro === null || valorFiltro === '') return true
        return item[clave] === valorFiltro
      })
    )
  }, [datos, criterios])

  function aplicarFiltro(campo: keyof T, valor: T[keyof T] | undefined) {
    setCriterios((prev) => ({ ...prev, [campo]: valor }))
  }

  function limpiarFiltro(campo: keyof T) {
    setCriterios((prev) => {
      const nuevo = { ...prev }
      delete nuevo[campo]
      return nuevo
    })
  }

  function limpiarTodo() { setCriterios({}) }

  return { resultados, criterios, aplicarFiltro, limpiarFiltro, limpiarTodo }
}
