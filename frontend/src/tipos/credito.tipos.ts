// El backend aún no tiene entidad Credito definida formalmente.
// Esta estructura está basada en el requisito del frontend:
// un crédito está asociado a una venta y a un cliente, y permite registrar pagos.

export enum EstadoCredito {
  Pendiente   = 'Pendiente',
  PagoParcial = 'PagoParcial',
  Pagado      = 'Pagado',
  Vencido     = 'Vencido',   // pago no realizado después de la fecha límite
}

export interface PagoCredito {
  id: string
  creditoId: string
  fecha: string           // ISO 8601
  monto: number
  observacion?: string
}

export interface Credito {
  id: string
  ventaId: string
  clienteId: string
  montoTotal: number
  montoPagado: number
  // saldoPendiente es calculado: montoTotal - montoPagado
  estado: EstadoCredito
  fechaCreacion: string   // ISO 8601
  pagos: PagoCredito[]
}
