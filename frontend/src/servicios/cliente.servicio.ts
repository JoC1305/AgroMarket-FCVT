import type { Cliente } from '../tipos/cliente.tipos'
import { http, type RespuestaCreado } from './http'

export async function obtenerTodos(): Promise<Cliente[]> {
  return http.get<Cliente[]>('/clientes')
}

export async function obtenerPorId(id: string): Promise<Cliente> {
  return http.get<Cliente>(`/clientes/${id}`)
}

export async function obtenerPorCedula(cedula: string): Promise<Cliente | null> {
  const lista = await http.get<Cliente[]>(`/clientes?busqueda=${encodeURIComponent(cedula.trim())}`)
  return lista.find((c) => c.cedula === cedula.trim()) ?? null
}

export async function crear(datos: Omit<Cliente, 'id' | 'fechaRegistro' | 'bloqueado'> & Partial<Pick<Cliente, 'fechaRegistro' | 'bloqueado'>>): Promise<Cliente> {
  const { id } = await http.post<RespuestaCreado>('/clientes', {
    cedula: datos.cedula,
    nombre: datos.nombre,
    telefono: datos.telefono,
    correo: datos.correo,
  })
  return obtenerPorId(id)
}

export async function actualizar(id: string, cambios: Partial<Omit<Cliente, 'id'>>): Promise<Cliente> {
  const actual = await obtenerPorId(id)
  const nuevo = { ...actual, ...cambios }
  await http.put(`/clientes/${id}`, {
    cedula: nuevo.cedula,
    nombre: nuevo.nombre,
    telefono: nuevo.telefono,
    correo: nuevo.correo,
  })
  if (cambios.bloqueado !== undefined && cambios.bloqueado !== actual.bloqueado) {
    await http.patch(`/clientes/${id}/bloqueo`, { bloqueado: cambios.bloqueado })
  }
  return obtenerPorId(id)
}

/** Solo se pueden eliminar clientes sin ventas ni créditos; el backend lo valida. */
export async function eliminar(id: string): Promise<void> {
  await http.delete(`/clientes/${id}`)
}

export async function bloquear(id: string): Promise<Cliente> {
  await http.patch(`/clientes/${id}/bloqueo`, { bloqueado: true })
  return obtenerPorId(id)
}

export async function desbloquear(id: string): Promise<Cliente> {
  await http.patch(`/clientes/${id}/bloqueo`, { bloqueado: false })
  return obtenerPorId(id)
}
