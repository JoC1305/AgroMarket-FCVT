import type { Credito, PagoCredito } from '../tipos/credito.tipos'
import { EstadoCredito } from '../tipos/credito.tipos'
import datos from '../datos/creditos.json'

let creditos: Credito[] = datos as unknown as Credito[]

export async function obtenerTodos(): Promise<Credito[]> {
  return creditos
}

export async function obtenerPorId(id: string): Promise<Credito> {
  const credito = creditos.find((c) => c.id === id)
  if (!credito) throw new Error(`Crédito con id ${id} no encontrado`)
  return credito
}

export async function obtenerPorCliente(clienteId: string): Promise<Credito[]> {
  return creditos.filter((c) => c.clienteId === clienteId)
}

export async function crear(datos_: Omit<Credito, 'id' | 'montoPagado' | 'estado' | 'fechaCreacion' | 'pagos'>): Promise<Credito> {
  const nuevo: Credito = {
    ...datos_,
    id: `cred-${Date.now()}`,
    montoPagado: 0,
    estado: EstadoCredito.Pendiente,
    fechaCreacion: new Date().toISOString(),
    pagos: [],
  }
  creditos = [...creditos, nuevo]
  return nuevo
}

export async function registrarPago(creditoId: string, monto: number, observacion?: string): Promise<Credito> {
  const indice = creditos.findIndex((c) => c.id === creditoId)
  if (indice === -1) throw new Error(`Crédito con id ${creditoId} no encontrado`)

  const credito = creditos[indice]
  const nuevoPago: PagoCredito = {
    id: `pago-${Date.now()}`,
    creditoId,
    fecha: new Date().toISOString(),
    monto,
    observacion,
  }

  const montoPagado = credito.montoPagado + monto
  const estado =
    montoPagado >= credito.montoTotal
      ? EstadoCredito.Pagado
      : EstadoCredito.PagoParcial

  const actualizado: Credito = {
    ...credito,
    montoPagado,
    estado,
    pagos: [...credito.pagos, nuevoPago],
  }

  creditos = creditos.map((c) => (c.id === creditoId ? actualizado : c))
  return actualizado
}
