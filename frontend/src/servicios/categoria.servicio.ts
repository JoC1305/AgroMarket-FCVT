import type { Categoria } from '../tipos/categoria.tipos'
import datos from '../datos/categorias.json'

export async function obtenerTodas(): Promise<Categoria[]> {
  return datos as Categoria[]
}

export async function obtenerPorId(id: string): Promise<Categoria> {
  const categoria = datos.find((c) => c.id === id)
  if (!categoria) throw new Error(`Categoría con id ${id} no encontrada`)
  return categoria as Categoria
}
