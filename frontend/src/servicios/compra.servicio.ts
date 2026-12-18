import type { Compra, DetalleCompra } from '../tipos/compra.tipos'
import { EstadoCompra } from '../tipos/compra.tipos'
import { http, type RespuestaCreado } from './http'

interface CompraApi {
  id: string
  proveedorId: string
  pedidoId: string | null
  fecha: string
  fechaEntrega: string
  total: number
  estado: EstadoCompra
  detalles: DetalleCompra[]
}

function desdeApi(c: CompraApi): Compra {
  return {
    id: c.id,
    proveedorId: c.proveedorId,
    fecha: c.fecha,
    fechaEntrega: c.fechaEntrega,
    total: c.total,
    estado: c.estado,
    detalles: c.detalles.map((d) => ({
      id: d.id,
      compraId: d.compraId,
      productoId: d.productoId,
      nombreProducto: d.nombreProducto,
      codigoBarras: d.codigoBarras,
      cantidad: d.cantidad,
      precioCompra: d.precioCompra,
    })),
  }
}

function cuerpo(datos: Pick<Compra, 'proveedorId' | 'fechaEntrega' | 'detalles'>) {
  return {
    proveedorId: datos.proveedorId,
    fechaEntrega: datos.fechaEntrega || null,
    detalles: datos.detalles.map((d) => ({
      productoId: d.productoId || null,
      cantidad: d.cantidad,
      precioCompra: d.precioCompra,
      nombreProducto: d.nombreProducto,
      codigoBarras: d.codigoBarras,
    })),
  }
}

export async function obtenerTodas(): Promise<Compra[]> {
  return (await http.get<CompraApi[]>('/compras')).map(desdeApi)
}

export async function obtenerPorId(id: string): Promise<Compra> {
  return desdeApi(await http.get<CompraApi>(`/compras/${id}`))
}

/** Registra la compra en estado Pendiente. El stock sube cuando se marca como Entregado. */
export async function crear(datos: Omit<Compra, 'id' | 'fecha' | 'estado'>): Promise<Compra> {
  const { id } = await http.post<RespuestaCreado>('/compras', cuerpo(datos))
  return obtenerPorId(id)
}

/** Solo se pueden editar compras pendientes. */
export async function actualizar(id: string, cambios: Partial<Omit<Compra, 'id'>>): Promise<Compra> {
  const actual = await obtenerPorId(id)
  await http.put(`/compras/${id}`, cuerpo({ ...actual, ...cambios }))
  return obtenerPorId(id)
}

export async function cambiarEstado(id: string, estado: EstadoCompra): Promise<Compra> {
  await http.patch(`/compras/${id}/estado`, { estado })
  return obtenerPorId(id)
}

/** Eliminar una compra equivale a cancelarla (si estaba entregada, el stock se revierte). */
export async function eliminar(id: string): Promise<void> {
  await http.delete(`/compras/${id}`)
}
