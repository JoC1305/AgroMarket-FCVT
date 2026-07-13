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

// Espejo de Venta
// Nota: el backend no tiene clienteId aún — se incluye como opcional
// anticipando que se agregará cuando se complete el módulo de créditos
export interface Venta {
  id: string
  numeroFactura: string   // generado como FACT-{id} hasta que el backend lo implemente
  fecha: string           // ISO 8601
  total: number
  esCredito: boolean | null
  metodoPago: MetodoPago
  usuarioId: string
  clienteId?: string      // pendiente en el backend
  detalles: DetalleVenta[]
}
