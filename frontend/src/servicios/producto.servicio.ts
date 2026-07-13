import type { Producto } from '../tipos/producto.tipos'
import datos from '../datos/productos.json'

// Estado en memoria para simular mutaciones durante la sesión
let productos: Producto[] = datos as Producto[]

export async function obtenerTodos(): Promise<Producto[]> {
  return productos
}

export async function obtenerPorId(id: string): Promise<Producto> {
  const producto = productos.find((p) => p.id === id)
  if (!producto) throw new Error(`Producto con id ${id} no encontrado`)
  return producto
}

export async function obtenerPorCodigoBarras(codigo: string): Promise<Producto | null> {
  return productos.find((p) => p.codigoBarras === codigo) ?? null
}

export async function crear(datos_: Omit<Producto, 'id' | 'fechaCreacion'>): Promise<Producto> {
  const nuevo: Producto = {
    ...datos_,
    id: `prod-${Date.now()}`,
    fechaCreacion: new Date().toISOString(),
  }
  productos = [...productos, nuevo]
  return nuevo
}

export async function actualizar(id: string, cambios: Partial<Omit<Producto, 'id'>>): Promise<Producto> {
  const indice = productos.findIndex((p) => p.id === id)
  if (indice === -1) throw new Error(`Producto con id ${id} no encontrado`)
  const actualizado = { ...productos[indice], ...cambios }
  productos = productos.map((p) => (p.id === id ? actualizado : p))
  return actualizado
}

export async function eliminar(id: string): Promise<void> {
  const existe = productos.some((p) => p.id === id)
  if (!existe) throw new Error(`Producto con id ${id} no encontrado`)
  productos = productos.filter((p) => p.id !== id)
}
