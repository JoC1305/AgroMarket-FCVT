// Espejo de Dominio.Entidades.Compras

export enum EstadoCompra {
  Pendiente = 'Pendiente',
  Entregado = 'Entregado',
  Cancelado = 'Cancelado',
}

// Espejo de DetalleCompra
export interface DetalleCompra {
  id: string
  compraId: string
  productoId: string | null   // null si el producto aún no existe en inventario
  nombreProducto: string      // Nombre registrado en la compra
  codigoBarras: string        // Código de barras (puede ser vacío en productos sin EAN-13)
  cantidad: number
  precioCompra: number
}

// Espejo de Compra
// Estado no está en el backend aún — se incluye para cubrir la funcionalidad
// de cambiar estado (Pendiente/Entregado/Cancelado) requerida en el frontend
export interface Compra {
  id: string
  proveedorId: string
  fecha: string           // ISO 8601 — fecha de registro de la compra
  fechaEntrega: string    // ISO 8601 — fecha esperada/real de entrega
  total: number
  estado: EstadoCompra
  detalles: DetalleCompra[]
}
