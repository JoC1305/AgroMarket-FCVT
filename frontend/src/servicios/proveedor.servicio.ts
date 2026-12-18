import type { Proveedor } from '../tipos/proveedor.tipos'
import { http, type RespuestaCreado } from './http'

export async function obtenerTodos(): Promise<Proveedor[]> {
  return http.get<Proveedor[]>('/proveedores?incluirInactivos=true')
}

export async function obtenerPorId(id: string): Promise<Proveedor> {
  const proveedor = (await obtenerTodos()).find((p) => p.id === id)
  if (!proveedor) throw new Error(`Proveedor con id ${id} no encontrado`)
  return proveedor
}

export async function crear(datos: Omit<Proveedor, 'id'>): Promise<Proveedor> {
  const { id } = await http.post<RespuestaCreado>('/proveedores', {
    nombre: datos.nombre,
    telefono: datos.telefono,
    correo: datos.correo,
    ruc: datos.ruc,
    suministros: datos.suministros,
  })
  return obtenerPorId(id)
}

export async function actualizar(id: string, cambios: Partial<Omit<Proveedor, 'id'>>): Promise<Proveedor> {
  const nuevo = { ...(await obtenerPorId(id)), ...cambios }
  await http.put(`/proveedores/${id}`, {
    nombre: nuevo.nombre,
    telefono: nuevo.telefono,
    correo: nuevo.correo,
    ruc: nuevo.ruc,
    suministros: nuevo.suministros,
    activo: nuevo.activo,
  })
  return obtenerPorId(id)
}

/** Solo se eliminan proveedores sin compras; los demás se desactivan. */
export async function eliminar(id: string): Promise<void> {
  await http.delete(`/proveedores/${id}`)
}

export async function toggleActivo(id: string): Promise<Proveedor> {
  const actual = await obtenerPorId(id)
  await http.patch(`/proveedores/${id}/estado`, { activo: !actual.activo })
  return obtenerPorId(id)
}
