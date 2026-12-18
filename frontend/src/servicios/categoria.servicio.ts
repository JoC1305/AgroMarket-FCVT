import type { Categoria } from '../tipos/categoria.tipos'
import { http } from './http'

export async function obtenerTodas(): Promise<Categoria[]> {
  return http.get<Categoria[]>('/categorias')
}

export async function obtenerPorId(id: string): Promise<Categoria> {
  const categoria = (await obtenerTodas()).find((c) => c.id === id)
  if (!categoria) throw new Error(`Categoría con id ${id} no encontrada`)
  return categoria
}
