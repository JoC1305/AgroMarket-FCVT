import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { AuthContexto } from './AuthContexto'
import type { Producto, MovimientoInventario } from '../tipos/producto.tipos'
import type { Categoria } from '../tipos/categoria.tipos'
import type { Venta } from '../tipos/venta.tipos'
import type { Compra } from '../tipos/compra.tipos'
import type { Credito } from '../tipos/credito.tipos'
import type { Cliente } from '../tipos/cliente.tipos'
import type { Proveedor } from '../tipos/proveedor.tipos'
import type { Usuario } from '../tipos/usuario.tipos'
import type { Gasto } from '../tipos/gasto.tipos'
import * as productoServicio from '../servicios/producto.servicio'
import * as categoriaServicio from '../servicios/categoria.servicio'
import * as ventaServicio from '../servicios/venta.servicio'
import * as compraServicio from '../servicios/compra.servicio'
import * as creditoServicio from '../servicios/credito.servicio'
import * as clienteServicio from '../servicios/cliente.servicio'
import * as proveedorServicio from '../servicios/proveedor.servicio'
import * as usuarioServicio from '../servicios/usuario.servicio'
import * as gastoServicio from '../servicios/gasto.servicio'
import * as movimientoServicio from '../servicios/movimiento.servicio'

// Colecciones que las pantallas leen desde la API. Reemplaza a los antiguos datos de prueba (src/datos/*.json).
export interface Colecciones {
  productos: Producto[]
  categorias: Categoria[]
  ventas: Venta[]
  compras: Compra[]
  creditos: Credito[]
  clientes: Cliente[]
  proveedores: Proveedor[]
  usuarios: Usuario[]
  gastos: Gasto[]
  movimientos: MovimientoInventario[]
}

export type NombreColeccion = keyof Colecciones

const CARGADORES: { [K in NombreColeccion]: () => Promise<Colecciones[K]> } = {
  productos: productoServicio.obtenerTodos,
  categorias: categoriaServicio.obtenerTodas,
  ventas: () => ventaServicio.obtenerTodas(),
  compras: compraServicio.obtenerTodas,
  creditos: creditoServicio.obtenerTodos,
  clientes: clienteServicio.obtenerTodos,
  proveedores: proveedorServicio.obtenerTodos,
  usuarios: usuarioServicio.obtenerTodos,
  gastos: gastoServicio.obtenerTodos,
  movimientos: () => movimientoServicio.obtenerTodos(),
}

const VACIO: Colecciones = {
  productos: [], categorias: [], ventas: [], compras: [], creditos: [],
  clientes: [], proveedores: [], usuarios: [], gastos: [], movimientos: [],
}

interface DatosContextoValor {
  datos: Colecciones
  cargadas: Set<NombreColeccion>
  errores: Partial<Record<NombreColeccion, string>>
  cargar: (nombres: readonly NombreColeccion[]) => Promise<void>
  limpiar: () => void
}

export const DatosContexto = createContext<DatosContextoValor | null>(null)

export function DatosProveedor({ children }: { children: ReactNode }) {
  const [datos, setDatos] = useState<Colecciones>(VACIO)
  const [cargadas, setCargadas] = useState<Set<NombreColeccion>>(new Set())
  const [errores, setErrores] = useState<Partial<Record<NombreColeccion, string>>>({})
  const enCurso = useRef(new Map<NombreColeccion, Promise<void>>())

  const cargar = useCallback(async (nombres: readonly NombreColeccion[]) => {
    await Promise.all(nombres.map((nombre) => {
      const existente = enCurso.current.get(nombre)
      if (existente) return existente

      const promesa = (CARGADORES[nombre]() as Promise<Colecciones[typeof nombre]>)
        .then((valor) => {
          setDatos((prev) => ({ ...prev, [nombre]: valor }))
          setCargadas((prev) => new Set(prev).add(nombre))
          setErrores((prev) => ({ ...prev, [nombre]: undefined }))
        })
        .catch((error: unknown) => {
          const mensaje = error instanceof Error ? error.message : 'No se pudieron cargar los datos'
          setErrores((prev) => ({ ...prev, [nombre]: mensaje }))
          setCargadas((prev) => new Set(prev).add(nombre))
        })
        .finally(() => enCurso.current.delete(nombre))

      enCurso.current.set(nombre, promesa)
      return promesa
    }))
  }, [])

  const limpiar = useCallback(() => {
    setDatos(VACIO)
    setCargadas(new Set())
    setErrores({})
  }, [])

  // Al cerrar sesión se descartan los datos del usuario anterior.
  const usuario = useContext(AuthContexto)?.usuario
  useEffect(() => {
    if (!usuario) limpiar()
  }, [usuario, limpiar])

  return (
    <DatosContexto.Provider value={{ datos, cargadas, errores, cargar, limpiar }}>
      {children}
    </DatosContexto.Provider>
  )
}
