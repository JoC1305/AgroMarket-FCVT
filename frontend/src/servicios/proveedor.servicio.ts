import type { Proveedor } from '../tipos/proveedor.tipos'
import datos from '../datos/proveedores.json'

let proveedores: Proveedor[] = datos as Proveedor[]

export async function obtenerTodos(): Promise<Proveedor[]> {
  return proveedores
}

export async function obtenerPorId(id: string): Promise<Proveedor> {
  const proveedor = proveedores.find((p) => p.id === id)
  if (!proveedor) throw new Error(`Proveedor con id ${id} no encontrado`)
  return proveedor
}

export async function crear(datos_: Omit<Proveedor, 'id'>): Promise<Proveedor> {
  const nuevo: Proveedor = { ...datos_, id: `prov-${Date.now()}` }
  proveedores = [...proveedores, nuevo]
  return nuevo
}

export async function actualizar(id: string, cambios: Partial<Omit<Proveedor, 'id'>>): Promise<Proveedor> {
  const indice = proveedores.findIndex((p) => p.id === id)
  if (indice === -1) throw new Error(`Proveedor con id ${id} no encontrado`)
  const actualizado = { ...proveedores[indice], ...cambios }
  proveedores = proveedores.map((p) => (p.id === id ? actualizado : p))
  return actualizado
}

export async function eliminar(id: string): Promise<void> {
  const existe = proveedores.some((p) => p.id === id)
  if (!existe) throw new Error(`Proveedor con id ${id} no encontrado`)
  proveedores = proveedores.filter((p) => p.id !== id)
}

export async function toggleActivo(id: string): Promise<Proveedor> {
  const proveedor = proveedores.find(p => p.id === id)
  if (!proveedor) throw new Error(`Proveedor con id ${id} no encontrado`)
  return actualizar(id, { activo: !proveedor.activo })
}
