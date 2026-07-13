import type { Venta } from '../tipos/venta.tipos'
import datos from '../datos/ventas.json'

let ventas: Venta[] = datos as unknown as Venta[]

export async function obtenerTodas(): Promise<Venta[]> {
  return ventas
}

export async function obtenerPorId(id: string): Promise<Venta> {
  const venta = ventas.find((v) => v.id === id)
  if (!venta) throw new Error(`Venta con id ${id} no encontrada`)
  return venta
}

export async function crear(datos_: Omit<Venta, 'id' | 'fecha'> & { fecha?: string }): Promise<Venta> {
  const nueva: Venta = {
    ...datos_,
    id: `venta-${Date.now()}`,
    fecha: datos_.fecha ?? new Date().toISOString(),
  }
  ventas = [...ventas, nueva]
  return nueva
}

export async function actualizar(id: string, cambios: Partial<Omit<Venta, 'id'>>): Promise<Venta> {
  const indice = ventas.findIndex((v) => v.id === id)
  if (indice === -1) throw new Error(`Venta con id ${id} no encontrada`)
  const actualizada = { ...ventas[indice], ...cambios }
  ventas = ventas.map((v) => (v.id === id ? actualizada : v))
  return actualizada
}

export async function eliminar(id: string): Promise<void> {
  const existe = ventas.some((v) => v.id === id)
  if (!existe) throw new Error(`Venta con id ${id} no encontrada`)
  ventas = ventas.filter((v) => v.id !== id)
}
