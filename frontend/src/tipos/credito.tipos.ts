// Espejo de Dominio.Entidades.Creditos.Credito (CreditoDto del backend).
// Un crédito se abre automáticamente al registrar una venta a crédito y permite registrar pagos.
// Estados del backend: Pendiente, Parcial, Cancelado (pagado) y Vencido.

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
  metodoPago?: string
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
  fechaVencimiento?: string // ISO 8601
  usuarioId?: string
  pagos: PagoCredito[]
}
