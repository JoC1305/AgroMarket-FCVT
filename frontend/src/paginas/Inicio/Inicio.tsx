import { useState, useMemo, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { RolUsuario } from '../../constantes/roles'
import { RUTAS } from '../../constantes/rutas'
import { Icono } from '../../componentes/comunes/Icono/Icono'
import { Modal } from '../../componentes/comunes/Modal/Modal'

import { useColecciones } from '../../hooks/useColecciones'
import { EstadoCredito } from '../../tipos/credito.tipos'

import estilos from './Inicio.module.css'

/* ------------------------------------------------------------------ */
/*  Helpers                                                             */
/* ------------------------------------------------------------------ */
const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

function mismoMes(fechaIso: string, ref: Date) {
  const d = new Date(fechaIso)
  return d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear()
}

function mismoDia(fechaIso: string, ref: Date) {
  const d = new Date(fechaIso)
  return d.getDate() === ref.getDate() && d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear()
}

function formatearFecha(fechaIso: string) {
  return new Intl.DateTimeFormat('es-EC', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(fechaIso))
}

/* ------------------------------------------------------------------ */
/*  Tipos                                                              */
/* ------------------------------------------------------------------ */
type TipoMovimiento    = 'venta' | 'compra' | 'credito'
type FiltroMovimiento  = 'todos' | TipoMovimiento

interface Movimiento {
  id:    string
  fecha: string
  tipo:  TipoMovimiento
  monto: number
  // payload original para el modal
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  datos: any
}

/* ------------------------------------------------------------------ */
/*  Modal de detalle                                                   */
/* ------------------------------------------------------------------ */
function DetalleMovimiento({ movimiento, nombreProducto }: { movimiento: Movimiento; nombreProducto: (id: string) => string }) {
  const d = movimiento.datos

  if (movimiento.tipo === 'venta') {
    return (
      <div className={estilos.detalleModal}>
        <p><strong>Fecha:</strong> {formatearFecha(d.fecha)}</p>
        <p><strong>Total:</strong> {fmt.format(d.total)}</p>
        <p><strong>Método de pago:</strong> {d.metodoPago}</p>
        <p><strong>Es crédito:</strong> {d.esCredito ? 'Sí' : 'No'}</p>
        <h3>Productos</h3>
        <div className={estilos.tablaDetalle}>
          <div className={`${estilos.filaDetalle} ${estilos.filaDetalleHead}`}>
            <span>Producto</span><span>Cant.</span><span>Precio unit.</span><span>Subtotal</span>
          </div>
          {d.detalles.map((det: { id: string; productoId: string; cantidad: number; precioUnitario: number }) => (
            <div className={estilos.filaDetalle} key={det.id}>
              <span>{nombreProducto(det.productoId)}</span>
              <span>{det.cantidad}</span>
              <span>{fmt.format(det.precioUnitario)}</span>
              <span>{fmt.format(det.cantidad * det.precioUnitario)}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (movimiento.tipo === 'compra') {
    return (
      <div className={estilos.detalleModal}>
        <p><strong>Fecha:</strong> {formatearFecha(d.fecha)}</p>
        <p><strong>Total:</strong> {fmt.format(d.total)}</p>
        <p><strong>Estado:</strong> {d.estado}</p>
        <h3>Productos</h3>
        <div className={estilos.tablaDetalle}>
          <div className={`${estilos.filaDetalle} ${estilos.filaDetalleHead}`}>
            <span>Producto</span><span>Cant.</span><span>Precio compra</span><span>Subtotal</span>
          </div>
          {d.detalles.map((det: { id: string; productoId: string | null; nombreProducto: string; cantidad: number; precioCompra: number }) => (
            <div className={estilos.filaDetalle} key={det.id}>
              <span>{det.productoId ? nombreProducto(det.productoId) : det.nombreProducto}</span>
              <span>{det.cantidad}</span>
              <span>{fmt.format(det.precioCompra)}</span>
              <span>{fmt.format(det.cantidad * det.precioCompra)}</span>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // crédito
  return (
    <div className={estilos.detalleModal}>
      <p><strong>Fecha:</strong> {formatearFecha(d.fechaCreacion)}</p>
      <p><strong>Monto total:</strong> {fmt.format(d.montoTotal)}</p>
      <p><strong>Monto pagado:</strong> {fmt.format(d.montoPagado)}</p>
      <p><strong>Saldo pendiente:</strong> {fmt.format(d.montoTotal - d.montoPagado)}</p>
      <p><strong>Estado:</strong> {d.estado}</p>
      {d.pagos.length > 0 && (
        <>
          <h3>Pagos registrados</h3>
          <div className={estilos.tablaDetalle}>
            <div className={`${estilos.filaDetalle} ${estilos.filaDetalleHead}`}>
              <span>Fecha</span><span>Monto</span><span>Observación</span>
            </div>
            {d.pagos.map((pago: { id: string; fecha: string; monto: number; observacion?: string }) => (
              <div className={estilos.filaDetalle} key={pago.id}>
                <span>{formatearFecha(pago.fecha)}</span>
                <span>{fmt.format(pago.monto)}</span>
                <span>{pago.observacion ?? '—'}</span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Página principal                                                    */
/* ------------------------------------------------------------------ */
export function Inicio() {
  const { usuario } = useAuth()
  const navegar  = useNavigate()
  const esAdmin  = usuario?.rol === RolUsuario.Administrador
  const hoy      = new Date()

  /* ---- Datos desde la API ---- */
  const { ventas: ventasData, compras: comprasData, creditos: creditosData, productos: productosData } =
    useColecciones(['ventas', 'compras', 'creditos', 'productos'])
  const nombreProducto = (id: string) => productosData.find(p => p.id === id)?.nombre ?? id

  /* ---- Métricas ---- */
  const ventasHoy        = ventasData.filter(v => mismoDia(v.fecha, hoy))
  const ventasMes        = ventasData.filter(v => mismoMes(v.fecha, hoy))
  const comprasMes       = comprasData.filter(c => mismoMes(c.fecha, hoy) && c.estado !== 'Cancelado')
  const creditosAbiertos = creditosData.filter(c => c.estado !== EstadoCredito.Pagado)

  const totalVentasHoy  = ventasHoy.reduce((s, v) => s + v.total, 0)
  const totalComprasMes = comprasMes.reduce((s, c) => s + c.total, 0)
  const totalCreditos   = creditosAbiertos.reduce((s, c) => s + (c.montoTotal - c.montoPagado), 0)

  const preciosPorProducto = Object.fromEntries(
    productosData.map(p => [p.id, { compra: p.precioCompra, venta: p.precioVenta }])
  )
  const utilidadesMes = ventasMes.reduce((suma, venta) =>
    suma + venta.detalles.reduce((s, d) => {
      const p = preciosPorProducto[d.productoId]
      return s + (p ? (p.venta - p.compra) * d.cantidad : 0)
    }, 0)
  , 0)

  /* ---- Movimientos ---- */
  const [filtro, setFiltro] = useState<FiltroMovimiento>('todos')
  const [movSeleccionado, setMovSeleccionado] = useState<Movimiento | null>(null)

  const movimientos: Movimiento[] = useMemo(() => {
    const mv: Movimiento[] = [
      ...ventasData.map(v  => ({ id: v.id,  fecha: v.fecha,          tipo: 'venta'   as TipoMovimiento, monto: v.total,                        datos: v })),
      ...comprasData.map(c => ({ id: c.id,  fecha: c.fecha,          tipo: 'compra'  as TipoMovimiento, monto: c.total,                        datos: c })),
      ...creditosData.map(c => ({ id: c.id, fecha: c.fechaCreacion,  tipo: 'credito' as TipoMovimiento, monto: c.montoTotal - c.montoPagado,   datos: c })),
    ]
    return mv.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
  }, [ventasData, comprasData, creditosData])

  const movimientosFiltrados = useMemo(
    () => filtro === 'todos' ? movimientos : movimientos.filter(m => m.tipo === filtro),
    [movimientos, filtro]
  )

  /* ---- Dropdown "Ver historial" ---- */
  const [historialAbierto, setHistorialAbierto] = useState(false)
  const refDropdown = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function cerrar(e: MouseEvent) {
      if (refDropdown.current && !refDropdown.current.contains(e.target as Node)) {
        setHistorialAbierto(false)
      }
    }
    document.addEventListener('mousedown', cerrar)
    return () => document.removeEventListener('mousedown', cerrar)
  }, [])

  function irA(ruta: string) {
    setHistorialAbierto(false)
    navegar(ruta)
  }

  /* ---- Bajo stock ---- */
  const productosBajoStock = productosData
    .filter(p => p.activo && p.stock <= p.stockMinimo)
    .sort((a, b) => (a.stock / (a.stockMinimo || 1)) - (b.stock / (b.stockMinimo || 1)))

  /* ---------------------------------------------------------------- */
  return (
    <div className={estilos.pagina}>

      {/* Encabezado */}
      <div className={estilos.encabezado}>
        <p className={estilos.eyebrow}>{esAdmin ? 'Administrador' : 'Vendedor'}</p>
        <h1>Bienvenido, {usuario?.nombre}</h1>
      </div>

      {/* ---- Métricas ---- */}
      <section className={estilos.grillametrica} aria-label="Resumen">

        <article className={`${estilos.tarjetametrica} ${estilos.verde}`}>
          <div className={`${estilos.iconometrica} ${estilos.iconoverde}`}><Icono nombre="ventas" tamano={18} /></div>
          <span>Hoy</span>
          <p>Ventas realizadas</p>
          <strong>{fmt.format(totalVentasHoy)}</strong>
        </article>

        {esAdmin && (
          <article className={`${estilos.tarjetametrica} ${estilos.teal}`}>
            <div className={`${estilos.iconometrica} ${estilos.iconoteal}`}><Icono nombre="tendencia" tamano={18} /></div>
            <span>Mensual</span>
            <p>Utilidades generadas</p>
            <strong>{fmt.format(utilidadesMes)}</strong>
          </article>
        )}

        <article className={`${estilos.tarjetametrica} ${estilos.coral}`}>
          <div className={`${estilos.iconometrica} ${estilos.iconocoral}`}><Icono nombre="creditos" tamano={18} /></div>
          <span>Pendientes</span>
          <p>Créditos abiertos</p>
          <strong>{fmt.format(totalCreditos)}</strong>
        </article>

        <article className={`${estilos.tarjetametrica} ${estilos.slate}`}>
          <div className={`${estilos.iconometrica} ${estilos.iconoslate}`}><Icono nombre="compras" tamano={18} /></div>
          <span>Suministros</span>
          <p>Compras del mes</p>
          <strong>{fmt.format(totalComprasMes)}</strong>
        </article>

      </section>

      {/* ---- Grid inferior ---- */}
      <div className={estilos.gridInferior}>

        {/* ---- Tabla de movimientos ---- */}
        <section className={estilos.panel}>
          <div className={estilos.panelCabecera}>
            <h2>Últimos movimientos</h2>

            <div className={estilos.accionesCabecera}>
              {/* Filtros */}
              <div className={estilos.filtros} role="group" aria-label="Filtrar movimientos">
                {(['todos', 'venta', 'compra', 'credito'] as FiltroMovimiento[]).map(f => (
                  <button
                    key={f}
                    type="button"
                    className={`${estilos.botonFiltro} ${filtro === f ? estilos.botonFiltroActivo : ''}`}
                    onClick={() => setFiltro(f)}
                  >
                    {f === 'todos' ? 'Todos' : f.charAt(0).toUpperCase() + f.slice(1)}
                  </button>
                ))}
              </div>

              {/* Dropdown Ver historial */}
              <div className={estilos.dropdown} ref={refDropdown}>
                <button
                  type="button"
                  className={estilos.botonHistorial}
                  onClick={() => setHistorialAbierto(v => !v)}
                  aria-expanded={historialAbierto}
                  aria-haspopup="menu"
                >
                  Ver historial
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M2 4l4 4 4-4" />
                  </svg>
                </button>

                {historialAbierto && (
                  <div className={estilos.dropdownMenu} role="menu">
                    <button role="menuitem" type="button" onClick={() => irA(RUTAS.ventas)}>
                      <Icono nombre="ventas"  tamano={14} /> Historial de ventas
                    </button>
                    <button role="menuitem" type="button" onClick={() => irA(RUTAS.compras)}>
                      <Icono nombre="compras" tamano={14} /> Historial de compras
                    </button>
                    <button role="menuitem" type="button" onClick={() => irA(RUTAS.creditos)}>
                      <Icono nombre="creditos" tamano={14} /> Historial de créditos
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Encabezado tabla */}
          <div className={`${estilos.filaTabla} ${estilos.filaEncabezado}`} role="row">
            <span>Fecha</span>
            <span>Tipo</span>
            <span className={estilos.derecha}>Monto</span>
            <span className={estilos.centro}>Detalle</span>
          </div>

          {movimientosFiltrados.length === 0 ? (
            <p className={estilos.vacio}>Sin movimientos para este filtro.</p>
          ) : (
            movimientosFiltrados.slice(0, 8).map(m => (
              <div className={estilos.filaTabla} role="row" key={m.id}>
                <span className={estilos.fecha}>{formatearFecha(m.fecha)}</span>
                <span>
                  <span className={`${estilos.badge} ${estilos[m.tipo]}`}>
                    {m.tipo.charAt(0).toUpperCase() + m.tipo.slice(1)}
                  </span>
                </span>
                <strong className={`${estilos.monto} ${estilos.derecha}`}>{fmt.format(m.monto)}</strong>
                <div className={estilos.centro}>
                  <button
                    type="button"
                    className={estilos.botonDetalle}
                    aria-label={`Ver detalle de ${m.tipo} ${m.id}`}
                    onClick={() => setMovSeleccionado(m)}
                  >
                    <Icono nombre="ojo" tamano={16} />
                  </button>
                </div>
              </div>
            ))
          )}
        </section>

        {/* ---- Bajo stock ---- */}
        <section className={estilos.panel}>
          <div className={estilos.panelCabecera}>
            <h2>Bajo stock</h2>
            <button type="button" className={estilos.botonVerInventario} onClick={() => navegar(RUTAS.inventario)}>
              <Icono nombre="inventario" tamano={14} />
              Ver inventario
            </button>
          </div>

          <div className={estilos.alertaConteo}>
            <strong>{productosBajoStock.length}</strong>
            <span>{productosBajoStock.length === 1 ? 'producto' : 'productos'} bajo el mínimo</span>
          </div>

          {productosBajoStock.length === 0 ? (
            <p className={estilos.vacio}>Todos los productos tienen stock suficiente.</p>
          ) : (
            <div className={estilos.listaStock}>
              {productosBajoStock.map(p => {
                const porcentaje = Math.min((p.stock / p.stockMinimo) * 100, 100)
                const critico    = p.stock === 0
                return (
                  <div key={p.id} className={estilos.filaStock}>
                    <div className={estilos.infoStock}>
                      <div>
                        <strong>{p.nombre}</strong>
                        <span>{p.stock} / {p.stockMinimo} unidades</span>
                      </div>
                      <em className={`${estilos.etiquetaStock} ${critico ? estilos.critico : estilos.bajo}`}>
                        {critico ? 'Sin stock' : 'Bajo'}
                      </em>
                    </div>
                    <div className={estilos.barraContenedor}>
                      <div
                        className={estilos.barraProgreso}
                        style={{ width: `${porcentaje}%` }}
                        role="progressbar"
                        aria-valuenow={p.stock}
                        aria-valuemin={0}
                        aria-valuemax={p.stockMinimo}
                        aria-label={`Stock de ${p.nombre}`}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

      </div>

      {/* ---- Modal de detalle de movimiento ---- */}
      <Modal
        abierto={movSeleccionado !== null}
        titulo={movSeleccionado ? `Detalle de ${movSeleccionado.tipo} — ${movSeleccionado.id}` : ''}
        onCerrar={() => setMovSeleccionado(null)}
        ancho="mediano"
      >
        {movSeleccionado && <DetalleMovimiento movimiento={movSeleccionado} nombreProducto={nombreProducto} />}
      </Modal>

    </div>
  )
}
