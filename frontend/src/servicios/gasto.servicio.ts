import type { Gasto } from '../tipos/gasto.tipos'
import { http, type RespuestaCreado } from './http'

export async function obtenerTodos(): Promise<Gasto[]> {
  return http.get<Gasto[]>('/gastos')
}

export async function obtenerPorId(id: string): Promise<Gasto> {
  const gasto = (await obtenerTodos()).find((g) => g.id === id)
  if (!gasto) throw new Error(`Gasto con id ${id} no encontrado`)
  return gasto
}

export async function crear(datos: Omit<Gasto, 'id' | 'usuarioId'> & { usuarioId?: string }): Promise<Gasto> {
  // El usuario del gasto lo toma el backend de la sesión.
  const { id } = await http.post<RespuestaCreado>('/gastos', {
    descripcion: datos.descripcion,
    monto: datos.monto,
    categoria: datos.categoria,
    fecha: datos.fecha || null,
  })
  return obtenerPorId(id)
}

export async function actualizar(id: string, cambios: Partial<Omit<Gasto, 'id'>>): Promise<Gasto> {
  const nuevo = { ...(await obtenerPorId(id)), ...cambios }
  await http.put(`/gastos/${id}`, {
    descripcion: nuevo.descripcion,
    monto: nuevo.monto,
    categoria: nuevo.categoria,
    fecha: nuevo.fecha,
  })
  return obtenerPorId(id)
}

export async function eliminar(id: string): Promise<void> {
  await http.delete(`/gastos/${id}`)
}
