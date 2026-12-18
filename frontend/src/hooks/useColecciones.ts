import { useContext, useEffect, useMemo } from 'react'
import { DatosContexto, type Colecciones, type NombreColeccion } from '../contextos/DatosContexto'

/**
 * Devuelve las colecciones pedidas desde la API.
 * Cada vez que una pantalla se monta vuelve a consultar al backend (los datos en caché se muestran mientras tanto),
 * así lo registrado en otra pantalla aparece sin recargar el navegador.
 *
 * Ejemplo: const { ventas, productos, cargando } = useColecciones(['ventas', 'productos'])
 */
export function useColecciones<const N extends readonly NombreColeccion[]>(nombres: N) {
  const contexto = useContext(DatosContexto)
  if (!contexto) throw new Error('useColecciones debe usarse dentro de <DatosProveedor>')

  const { datos, cargadas, errores, cargar } = contexto
  const clave = nombres.join(',')

  useEffect(() => {
    void cargar(nombres)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clave, cargar])

  const cargando = nombres.some((n) => !cargadas.has(n))
  const error = nombres.map((n) => errores[n]).find(Boolean)

  return useMemo(() => {
    const seleccion = {} as Pick<Colecciones, N[number]>
    for (const n of nombres) (seleccion as Record<string, unknown>)[n] = datos[n]
    return { ...seleccion, cargando, error, recargar: () => cargar(nombres) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [datos, cargando, error, clave])
}
