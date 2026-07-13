import type { Cliente } from '../tipos/cliente.tipos'
import datos from '../datos/clientes.json'

let clientes: Cliente[] = datos as Cliente[]

export async function obtenerTodos(): Promise<Cliente[]> {
  return clientes
}

export async function obtenerPorId(id: string): Promise<Cliente> {
  const cliente = clientes.find((c) => c.id === id)
  if (!cliente) throw new Error(`Cliente con id ${id} no encontrado`)
  return cliente
}

export async function obtenerPorCedula(cedula: string): Promise<Cliente | null> {
  return clientes.find((c) => c.cedula === cedula) ?? null
}

export async function crear(datos_: Omit<Cliente, 'id'>): Promise<Cliente> {
  const nuevo: Cliente = { ...datos_, id: `cli-${Date.now()}` }
  clientes = [...clientes, nuevo]
  return nuevo
}

export async function actualizar(id: string, cambios: Partial<Omit<Cliente, 'id'>>): Promise<Cliente> {
  const indice = clientes.findIndex((c) => c.id === id)
  if (indice === -1) throw new Error(`Cliente con id ${id} no encontrado`)
  const actualizado = { ...clientes[indice], ...cambios }
  clientes = clientes.map((c) => (c.id === id ? actualizado : c))
  return actualizado
}

export async function eliminar(id: string): Promise<void> {
  const existe = clientes.some((c) => c.id === id)
  if (!existe) throw new Error(`Cliente con id ${id} no encontrado`)
  clientes = clientes.filter((c) => c.id !== id)
}

export async function bloquear(id: string): Promise<Cliente> {
  return actualizar(id, { bloqueado: true })
}

export async function desbloquear(id: string): Promise<Cliente> {
  return actualizar(id, { bloqueado: false })
}
