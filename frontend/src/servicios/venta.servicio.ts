import type { Venta, MetodoPago, EstadoVenta } from '../tipos/venta.tipos'
import { http, type RespuestaCreado } from './http'

interface VentaApi {
  id: string
  numeroFactura: string
  usuarioId: string
  clienteId: string | null
  fecha: string
  total: number
  esCredito: boolean | null
  metodoPago: MetodoPago
  estado: EstadoVenta
  detalles: { id: string; ventaId: string; productoId: string; cantidad: number; precioUnitario: number }[]
}

function desdeApi(v: VentaApi): Venta {
  return {
    id: v.id,
    numeroFactura: v.numeroFactura,
    fecha: v.fecha,
    total: v.total,
    esCredito: v.esCredito,
    metodoPago: v.metodoPago,
    usuarioId: v.usuarioId,
    clienteId: v.clienteId ?? undefined,
    estado: v.estado,
    detalles: v.detalles.map((d) => ({
      id: d.id,
      ventaId: d.ventaId,
      productoId: d.productoId,
      cantidad: d.cantidad,
      precioUnitario: d.precioUnitario,
    })),
  }
}

type DatosVenta = Pick<Venta, 'metodoPago' | 'esCredito' | 'detalles'> & { clienteId?: string; fecha?: string }

function cuerpo(datos: DatosVenta) {
  return {
    metodoPago: datos.metodoPago,
    esCredito: datos.esCredito,
    clienteId: datos.clienteId || null,
    // Solo el administrador puede cambiar la fecha; el backend ignora este campo para el vendedor.
    fecha: datos.fecha ?? null,
    detalles: datos.detalles.map((d) => ({
      productoId: d.productoId,
      cantidad: d.cantidad,
      precioUnitario: d.precioUnitario,
    })),
  }
}

export async function obtenerTodas(incluirCanceladas = false): Promise<Venta[]> {
  return (await http.get<VentaApi[]>(`/ventas?incluirCanceladas=${incluirCanceladas}`)).map(desdeApi)
}

export async function obtenerPorId(id: string): Promise<Venta> {
  return desdeApi(await http.get<VentaApi>(`/ventas/${id}`))
}

/** Registra la venta. Si es a crédito, el backend abre el crédito del cliente automáticamente. */
export async function crear(datos: Omit<Venta, 'id' | 'fecha' | 'numeroFactura'> & { fecha?: string; numeroFactura?: string }): Promise<Venta> {
  const { id } = await http.post<RespuestaCreado>('/ventas', cuerpo(datos))
  return obtenerPorId(id)
}

export async function actualizar(id: string, cambios: Partial<Omit<Venta, 'id'>>): Promise<Venta> {
  const actual = await obtenerPorId(id)
  await http.put(`/ventas/${id}`, cuerpo({ ...actual, ...cambios }))
  return obtenerPorId(id)
}

/** Las ventas no se borran: se cancelan y el stock regresa al inventario. */
export async function eliminar(id: string): Promise<void> {
  await http.delete(`/ventas/${id}`)
}
