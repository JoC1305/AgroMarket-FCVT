import type { Gasto } from '../tipos/gasto.tipos'
import { CategoriaGasto } from '../tipos/gasto.tipos'
import datos from '../datos/gastos.json'

let gastos: Gasto[] = datos as Gasto[]

export async function obtenerTodos(): Promise<Gasto[]> {
  return gastos
}

export async function obtenerPorId(id: string): Promise<Gasto> {
  const gasto = gastos.find(g => g.id === id)
  if (!gasto) throw new Error(`Gasto con id ${id} no encontrado`)
  return gasto
}

export async function crear(datos_: Omit<Gasto, 'id'>): Promise<Gasto> {
  const nuevo: Gasto = {
    ...datos_,
    id: `gasto-${Date.now()}`,
  }
  gastos = [...gastos, nuevo]
  return nuevo
}

export async function actualizar(id: string, cambios: Partial<Omit<Gasto, 'id'>>): Promise<Gasto> {
  const idx = gastos.findIndex(g => g.id === id)
  if (idx === -1) throw new Error(`Gasto con id ${id} no encontrado`)
  const actualizado = { ...gastos[idx], ...cambios }
  gastos = gastos.map(g => g.id === id ? actualizado : g)
  return actualizado
}

export async function eliminar(id: string): Promise<void> {
  const existe = gastos.some(g => g.id === id)
  if (!existe) throw new Error(`Gasto con id ${id} no encontrado`)
  gastos = gastos.filter(g => g.id !== id)
}

// Helpers de categoría
export function etiquetaCategoria(cat: CategoriaGasto): string {
  return cat === CategoriaGasto.Operativo ? 'Operativo' : 'Otro'
}
