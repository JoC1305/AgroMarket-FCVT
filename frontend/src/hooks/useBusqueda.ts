import { useState, useMemo } from 'react'

/**
 * Hook genérico para búsqueda en texto.
 * @param datos - Array de elementos a filtrar
 * @param campos - Claves del objeto que se incluirán en la búsqueda
 */
export function useBusqueda<T extends object>(datos: T[], campos: (keyof T)[]) {
  const [termino, setTermino] = useState('')

  const resultados = useMemo(() => {
    const terminoNormalizado = termino.trim().toLowerCase()
    if (!terminoNormalizado) return datos

    return datos.filter((item) =>
      campos.some((campo) => {
        const valor = item[campo]
        return typeof valor === 'string' && valor.toLowerCase().includes(terminoNormalizado)
      })
    )
  }, [datos, campos, termino])

  function limpiar() { setTermino('') }

  return { termino, setTermino, resultados, limpiar }
}
