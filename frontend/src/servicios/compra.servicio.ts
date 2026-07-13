import type { Compra } from '../tipos/compra.tipos'
import { EstadoCompra } from '../tipos/compra.tipos'
import datos from '../datos/compras.json'

let compras: Compra[] = datos as unknown as Compra[]

export async function obtenerTodas(): Promise<Compra[]> {
  return compras
}

export async function obtenerPorId(id: string): Promise<Compra> {
  const compra = compras.find((c) => c.id === id)
  if (!compra) throw new Error(`Compra con id ${id} no encontrada`)
  return compra
}

export async function crear(datos_: Omit<Compra, 'id' | 'fecha' | 'estado'>): Promise<Compra> {
  const nueva: Compra = {
    ...datos_,
    id: `compra-${Date.now()}`,
    fecha: new Date().toISOString(),
    estado: EstadoCompra.Pendiente,
  }
  compras = [...compras, nueva]
  return nueva
}

export async function actualizar(id: string, cambios: Partial<Omit<Compra, 'id'>>): Promise<Compra> {
  const indice = compras.findIndex((c) => c.id === id)
  if (indice === -1) throw new Error(`Compra con id ${id} no encontrada`)
  const actualizada = { ...compras[indice], ...cambios }
  compras = compras.map((c) => (c.id === id ? actualizada : c))
  return actualizada
}

export async function cambiarEstado(id: string, estado: EstadoCompra): Promise<Compra> {
  const indice = compras.findIndex((c) => c.id === id)
  if (indice === -1) throw new Error(`Compra con id ${id} no encontrada`)
  const actualizada = { ...compras[indice], estado }
  compras = compras.map((c) => (c.id === id ? actualizada : c))
  return actualizada
}

export async function eliminar(id: string): Promise<void> {
  const existe = compras.some((c) => c.id === id)
  if (!existe) throw new Error(`Compra con id ${id} no encontrada`)
  compras = compras.filter((c) => c.id !== id)
}
