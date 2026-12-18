// Espejo de Dominio.Entidades.Ventas

// Espejo del enum MetodoPago del backend
export enum MetodoPago {
  Efectivo = 'Efectivo',
  Credito = 'Credito',
  TarjetaDebito = 'TarjetaDebito',
  TransferenciaBancaria = 'TransferenciaBancaria',
  Otro = 'Otro',
}

// Espejo de DetalleVenta
export interface DetalleVenta {
  id: string
  ventaId: string
  productoId: string
  cantidad: number
  precioUnitario: number
  // subtotal es calculado: cantidad * precioUnitario
}

export type EstadoVenta = 'EnProceso' | 'Completada' | 'Cancelada'

// Espejo de Venta (VentaDto del backend)
export interface Venta {
  id: string
  numeroFactura: string   // generado por el backend: FACT-AAAAMMDD-XXXXXX
  fecha: string           // ISO 8601
  total: number
  esCredito: boolean | null
  metodoPago: MetodoPago
  usuarioId: string
  clienteId?: string      // obligatorio en ventas a crédito
  estado?: EstadoVenta
  detalles: DetalleVenta[]
}
