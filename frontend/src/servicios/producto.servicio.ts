import type { Producto } from '../tipos/producto.tipos'
import { http, type RespuestaCreado } from './http'

// ProductoDto del backend (incluye la ganancia calculada)
interface ProductoApi extends Omit<Producto, 'codigoBarras'> {
  codigoBarras: string
  ganancia: number
}

function desdeApi(p: ProductoApi): Producto {
  return {
    id: p.id,
    codigoBarras: p.codigoBarras || undefined,
    nombre: p.nombre,
    precioCompra: p.precioCompra,
    precioVenta: p.precioVenta,
    descripcion: p.descripcion,
    stock: p.stock,
    stockMinimo: p.stockMinimo,
    activo: p.activo,
    fechaCreacion: p.fechaCreacion,
    idCategoria: p.idCategoria,
  }
}

// El backend exige un código único: los productos propios sin EAN-13 reciben un código interno.
function codigoOInterno(codigo?: string) {
  return codigo?.trim() || `INT-${Date.now().toString(36).toUpperCase()}`
}

export async function obtenerTodos(): Promise<Producto[]> {
  return (await http.get<ProductoApi[]>('/productos?incluirInactivos=true')).map(desdeApi)
}

export async function obtenerPorId(id: string): Promise<Producto> {
  return desdeApi(await http.get<ProductoApi>(`/productos/${id}`))
}

export async function obtenerPorCodigoBarras(codigo: string): Promise<Producto | null> {
  const lista = await http.get<ProductoApi[]>(`/productos?incluirInactivos=true&codigoBarras=${encodeURIComponent(codigo)}`)
  return lista.length > 0 ? desdeApi(lista[0]) : null
}

export async function crear(datos: Omit<Producto, 'id' | 'fechaCreacion'>): Promise<Producto> {
  const { id } = await http.post<RespuestaCreado>('/productos', {
    codigoBarras: codigoOInterno(datos.codigoBarras),
    nombre: datos.nombre,
    precioCompra: datos.precioCompra,
    precioVenta: datos.precioVenta,
    idCategoria: datos.idCategoria,
    descripcion: datos.descripcion,
    stock: datos.stock,
    stockMinimo: datos.stockMinimo,
  })
  if (datos.activo === false) {
    return actualizar(id, { activo: false })
  }
  return obtenerPorId(id)
}

/**
 * Actualiza los datos del producto. Si cambia el stock se registra un ajuste de inventario
 * (entrada o salida) para que quede en el kardex.
 */
export async function actualizar(id: string, cambios: Partial<Omit<Producto, 'id'>>): Promise<Producto> {
  const actual = await obtenerPorId(id)
  const nuevo = { ...actual, ...cambios }

  await http.put(`/productos/${id}`, {
    codigoBarras: codigoOInterno(nuevo.codigoBarras),
    nombre: nuevo.nombre,
    precioCompra: nuevo.precioCompra,
    precioVenta: nuevo.precioVenta,
    idCategoria: nuevo.idCategoria,
    descripcion: nuevo.descripcion,
    stockMinimo: nuevo.stockMinimo,
    activo: nuevo.activo,
  })

  if (cambios.stock !== undefined && cambios.stock !== actual.stock) {
    const diferencia = cambios.stock - actual.stock
    await http.post(`/productos/${id}/ajustes-stock`, {
      tipo: diferencia > 0 ? 'Entrada' : 'Salida',
      cantidad: Math.abs(diferencia),
      motivo: 'Corrección manual de existencias',
    })
  }

  return obtenerPorId(id)
}

export async function eliminar(id: string): Promise<void> {
  await http.delete(`/productos/${id}`)
}
