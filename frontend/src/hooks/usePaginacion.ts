import { useState, useMemo, useContext } from 'react'
import { MostrarTodoContexto } from '../contextos/ExportacionContexto'

const TAMANO_PAGINA_DEFAULT = 10

export function usePaginacion<T>(datos: T[], tamanoPagina = TAMANO_PAGINA_DEFAULT) {
  const [pagina, setPagina] = useState(1)
  const mostrarTodo = useContext(MostrarTodoContexto)

  const totalPaginas = Math.max(1, Math.ceil(datos.length / tamanoPagina))

  // Si los datos cambian (ej: búsqueda filtra resultados), volver a página 1
  const datosPagina = useMemo(() => {
    if (mostrarTodo) return datos
    const inicio = (pagina - 1) * tamanoPagina
    return datos.slice(inicio, inicio + tamanoPagina)
  }, [datos, pagina, tamanoPagina, mostrarTodo])

  function irAPagina(nuevaPagina: number) {
    const paginaValida = Math.min(Math.max(1, nuevaPagina), totalPaginas)
    setPagina(paginaValida)
  }

  function paginaSiguiente() { irAPagina(pagina + 1) }
  function paginaAnterior()  { irAPagina(pagina - 1) }
  function reiniciar()       { setPagina(1) }

  return {
    datosPagina,
    pagina,
    totalPaginas,
    total: datos.length,
    irAPagina,
    paginaSiguiente,
    paginaAnterior,
    reiniciar,
    esPrimeraPagina: pagina === 1,
    esUltimaPagina: pagina === totalPaginas,
  }
}
