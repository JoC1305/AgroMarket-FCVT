import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../../hooks/useAuth'
import { usePermiso } from '../../../../hooks/usePermiso'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { useFiltroFecha, estaEnPeriodo, fechaReferenciaISO } from '../../../../hooks/useFiltroFecha'
import { RolUsuario } from '../../../../constantes/roles'
import { RUTAS } from '../../../../constantes/rutas'
import { Icono } from '../../../../componentes/comunes/Icono/Icono'
import { Modal } from '../../../../componentes/comunes/Modal/Modal'
import { FiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import { MetodoPago } from '../../../../tipos/venta.tipos'
import * as ventaServicio from '../../../../servicios/venta.servicio'
import type { Venta } from '../../../../tipos/venta.tipos'
import type { Cliente } from '../../../../tipos/cliente.tipos'
import type { Producto } from '../../../../tipos/producto.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import { mensajeError } from '../../../../servicios/http'
import estilos from './ListaVentas.module.css'

/* ------------------------------------------------------------------ */
const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

function formatearFecha(iso: string) {
  return new Intl.DateTimeFormat('es-EC', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

const etiquetaMetodo: Record<MetodoPago, string> = {
  [MetodoPago.Efectivo]:              'Efectivo',
  [MetodoPago.Credito]:               'Crédito',
  [MetodoPago.TarjetaDebito]:         'Tarjeta débito',
  [MetodoPago.TransferenciaBancaria]: 'Transferencia',
  [MetodoPago.Otro]:                  'Otro',
}

const colorMetodo: Record<MetodoPago, string> = {
  [MetodoPago.Efectivo]:              estilos.badgeEfectivo,
  [MetodoPago.Credito]:               estilos.badgeCredito,
  [MetodoPago.TarjetaDebito]:         estilos.badgeTarjeta,
  [MetodoPago.TransferenciaBancaria]: estilos.badgeTransferencia,
  [MetodoPago.Otro]:                  estilos.badgeOtro,
}

/* ------------------------------------------------------------------ */
export function ListaVentas() {
  const { usuario }      = useAuth()
  const navegar          = useNavigate()
  const { mostrarNotificacion } = useNotificacion()
  const puedeCrear    = usePermiso('ventas', 'crear')
  const puedeEditar   = usePermiso('ventas', 'editar')
  const puedeEliminar = usePermiso('ventas', 'eliminar')
  const esAdmin       = usuario?.rol === RolUsuario.Administrador

  // Datos desde la API
  const datos = useColecciones(['ventas', 'productos', 'clientes'])
  const [ventas, setVentas] = useState<Venta[]>([])
  useEffect(() => setVentas(datos.ventas), [datos.ventas])

  /* Mapas de acceso rápido */
  const productoPorId: Record<string, Producto> = useMemo(
    () => Object.fromEntries(datos.productos.map(p => [p.id, p])), [datos.productos])
  const clientePorId: Record<string, Cliente> = useMemo(
    () => Object.fromEntries(datos.clientes.map(c => [c.id, c])), [datos.clientes])

  // Filtro de período — cast necesario porque el hook es genérico
  const { filtroEstado, setFiltroEstado, datosFiltrados: _ventasPeriodo } =
    useFiltroFecha(ventas as unknown as Record<string, unknown>[], 'fecha', 'mes')
  const ventasPeriodo = _ventasPeriodo as unknown as Venta[]

  // Filtro método de pago
  const [metodoPagoFiltro, setMetodoPagoFiltro] = useState<string>('todos')

  const ventasFiltradas = useMemo(() =>
    metodoPagoFiltro === 'todos'
      ? ventasPeriodo
      : ventasPeriodo.filter(v => v.metodoPago === metodoPagoFiltro),
    [ventasPeriodo, metodoPagoFiltro]
  )

  // ---- Métricas ----
  // Referencia: mes más reciente en los datos (no hoy, para que funcione con mocks del pasado)
  const fechaRef = useMemo(() =>
    fechaReferenciaISO(ventas as unknown as Record<string, unknown>[], 'fecha'),
    [ventas]
  )

  const ventasMes = useMemo(() =>
    ventas.filter(v => estaEnPeriodo(v.fecha, 'mes', fechaRef, fechaRef)),
    [ventas, fechaRef]
  )
  const ventasHoy = useMemo(() =>
    ventas.filter(v => estaEnPeriodo(v.fecha, 'dia', fechaRef, fechaRef)),
    [ventas, fechaRef]
  )

  const totalMes      = ventasMes.reduce((s, v) => s + v.total, 0)
  const cantidadMes   = ventasMes.length
  const utilidadesMes = useMemo(() => ventasMes.reduce((suma, venta) =>
    suma + venta.detalles.reduce((s, d) => {
      const p = productoPorId[d.productoId]
      return s + (p ? (p.precioVenta - p.precioCompra) * d.cantidad : 0)
    }, 0)
  , 0), [ventasMes, productoPorId])

  const totalHoy    = ventasHoy.reduce((s, v) => s + v.total, 0)
  const cantidadHoy = ventasHoy.length

  const creditosMes    = ventasMes.filter(v => v.esCredito)
  const totalCreditos  = creditosMes.reduce((s, v) => s + v.total, 0)

  const metodoPagoFrecuente = useMemo(() => {
    if (ventasMes.length === 0) return '—'
    const conteo = ventasMes.reduce<Record<string, number>>((acc, v) => {
      acc[v.metodoPago] = (acc[v.metodoPago] ?? 0) + 1
      return acc
    }, {})
    const top = Object.entries(conteo).sort(([,a],[,b]) => b - a)[0]
    return top ? etiquetaMetodo[top[0] as MetodoPago] ?? top[0] : '—'
  }, [ventasMes])

  // ---- Modal detalle / eliminar ----
  const [ventaDetalle,  setVentaDetalle]  = useState<Venta | null>(null)
  const [confirmarElim, setConfirmarElim] = useState<Venta | null>(null)

  async function eliminarVenta(id: string) {
    try {
      await ventaServicio.eliminar(id)
      setVentas(prev => prev.filter(v => v.id !== id))
      mostrarNotificacion('Venta cancelada y stock devuelto al inventario', 'exito')
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo cancelar la venta'), 'error')
    } finally {
      setConfirmarElim(null)
    }
  }

  // ---- Exportar CSV ----
  function exportarCSV() {
    const filas = [
      ['Fecha', 'Cliente', 'Producto', 'Cantidad', 'Precio unit.', 'Subtotal', 'Total venta', 'Método de pago'],
      ...ventasFiltradas.flatMap(v => {
        const cliente = v.clienteId ? (clientePorId[v.clienteId]?.nombre ?? 'Cliente no registrado') : 'Consumidor final'
        return v.detalles.map((d, i) => [
          i === 0 ? formatearFecha(v.fecha) : '',
          i === 0 ? cliente : '',
          productoPorId[d.productoId]?.nombre ?? d.productoId,
          String(d.cantidad),
          fmt.format(d.precioUnitario),
          fmt.format(d.cantidad * d.precioUnitario),
          i === 0 ? fmt.format(v.total) : '',
          i === 0 ? etiquetaMetodo[v.metodoPago] ?? v.metodoPago : '',
        ])
      }),
    ]
    const csv = filas.map(f => f.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'ventas.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  /* ---------------------------------------------------------------- */
  return (
    <div className={estilos.pagina}>

      {/* Encabezado */}
      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Principal / Ventas</p>
          <h1>Registro de Ventas</h1>
        </div>
        <div className={estilos.accionesEncabezado}>
          <button type="button" className={estilos.botonSecundario} onClick={exportarCSV}>
            <Icono nombre="descargar" tamano={14} /> Exportar
          </button>
          {puedeCrear && (
            <button type="button" className={estilos.botonPrimario} onClick={() => navegar(RUTAS.ventasNueva)}>
              <Icono nombre="mas" tamano={14} /> Nueva venta
            </button>
          )}
        </div>
      </div>

      {/* ---- Métricas ---- */}
      <section
        className={`${estilos.grillametrica} ${!esAdmin ? estilos.grilla2 : ''}`}
        aria-label="Resumen de ventas"
      >
        {/* Total mes — solo admin */}
        {esAdmin && (
          <article className={estilos.tarjetaFoco}>
            <span>Ventas del mes</span>
            <strong>{fmt.format(totalMes)}</strong>
            <div className={estilos.tarjetaFocoDetalle}>
              <p>{cantidadMes} ventas realizadas</p>
              <p>Utilidades: <b>{fmt.format(utilidadesMes)}</b></p>
            </div>
          </article>
        )}

        {/* Ventas de hoy — ambos roles */}
        <article className={estilos.tarjetaPequena}>
          <span>Ventas del día</span>
          <strong>{cantidadHoy} ventas</strong>
          <p>{fmt.format(totalHoy)}</p>
        </article>

        {/* Créditos — solo admin */}
        {esAdmin && (
          <article className={`${estilos.tarjetaPequena} ${estilos.tarjetaCredito}`}>
            <span>Créditos del mes</span>
            <strong>{creditosMes.length} créditos</strong>
            <p>{fmt.format(totalCreditos)}</p>
          </article>
        )}

        {/* Método frecuente — ambos roles */}
        <article className={`${estilos.tarjetaPequena} ${estilos.tarjetaMetodo}`}>
          <span>Método más frecuente</span>
          <strong>{metodoPagoFrecuente}</strong>
          <p>Método más usado</p>
        </article>

      </section>

      {/* ---- Filtros ---- */}
      <div className={estilos.toolbar}>
        <FiltroPeriodo estado={filtroEstado} onChange={setFiltroEstado} />
        <label className={estilos.campoFiltro}>
          <span>Método de pago</span>
          <select value={metodoPagoFiltro} onChange={e => setMetodoPagoFiltro(e.target.value)}>
            <option value="todos">Todos los métodos</option>
            {Object.entries(etiquetaMetodo).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </label>
      </div>

      {/* ---- Tabla ---- */}
      <section className={estilos.panelTabla}>
        <div className={estilos.tablaScroll} role="table" aria-label="Ventas registradas">
          <div className={estilos.tablaInterna}>

          {/* Encabezado */}
          <div className={`${estilos.filaEncabezado}`} role="row">
            <span>Fecha</span>
            <span>Cliente</span>
            <span>Producto</span>
            <span className={estilos.centro}>Cantidad</span>
            <span className={estilos.derecha}>Precio unit.</span>
            <span className={estilos.derecha}>Total venta</span>
            <span className={estilos.centro}>Método</span>
            <span className={estilos.centro}>Acciones</span>
          </div>

          {ventasFiltradas.length === 0 ? (
            <p className={estilos.vacio}>No hay ventas para los filtros seleccionados.</p>
          ) : (
            ventasFiltradas.map(venta => {
              const cliente = venta.clienteId
                ? (clientePorId[venta.clienteId]?.nombre ?? 'Cliente no registrado')
                : 'Consumidor final'

              return (
                <div className={estilos.grupoVenta} key={venta.id} role="rowgroup">
                  {venta.detalles.map((detalle, idx) => {
                    const producto = productoPorId[detalle.productoId]
                    const esPrimera = idx === 0
                    const esUltima  = idx === venta.detalles.length - 1

                    return (
                      <div
                        key={detalle.id}
                        className={`${estilos.filaDetalle} ${esPrimera ? estilos.filaPrimera : estilos.filaSecundaria} ${esUltima ? estilos.filaUltima : ''}`}
                        role="row"
                      >
                        {/* Fecha — solo en primera fila del grupo */}
                        <span className={`${estilos.fecha} ${!esPrimera ? estilos.celdaVacia : ''}`}>
                          {esPrimera ? formatearFecha(venta.fecha) : ''}
                        </span>

                        {/* Cliente — solo en primera fila */}
                        <span className={`${estilos.cliente} ${!esPrimera ? estilos.celdaVacia : ''}`}>
                          {esPrimera ? cliente : ''}
                        </span>

                        {/* Producto */}
                        <span className={estilos.producto}>
                          {producto?.nombre ?? detalle.productoId}
                        </span>

                        {/* Cantidad */}
                        <span className={estilos.centro}>{detalle.cantidad}</span>

                        {/* Precio unitario */}
                        <span className={estilos.derecha}>{fmt.format(detalle.precioUnitario)}</span>

                        {/* Total venta — solo en primera fila */}
                        <strong className={`${estilos.derecha} ${!esPrimera ? estilos.celdaVacia : ''}`}>
                          {esPrimera ? fmt.format(venta.total) : ''}
                        </strong>

                        {/* Método de pago — solo en primera fila */}
                        <div className={`${estilos.centro} ${!esPrimera ? estilos.celdaVacia : ''}`}>
                          {esPrimera && (
                            <span className={`${estilos.badge} ${colorMetodo[venta.metodoPago] ?? ''}`}>
                              {etiquetaMetodo[venta.metodoPago] ?? venta.metodoPago}
                            </span>
                          )}
                        </div>

                        {/* Acciones — solo en primera fila */}
                        <div className={`${estilos.acciones} ${estilos.centro} ${!esPrimera ? estilos.celdaVacia : ''}`}>
                          {esPrimera && (
                            <>
                              <button
                                type="button"
                                className={estilos.botonAccion}
                                title="Ver detalle"
                                onClick={() => setVentaDetalle(venta)}
                              >
                                <Icono nombre="ojo" tamano={15} />
                              </button>
                              {puedeEditar && (
                                <button
                                  type="button"
                                  className={estilos.botonAccion}
                                  title="Editar"
                                  onClick={() => navegar(RUTAS.ventasEditar(venta.id))}
                                >
                                  <Icono nombre="editar" tamano={15} />
                                </button>
                              )}
                              {puedeEliminar && esAdmin && (
                                <button
                                  type="button"
                                  className={`${estilos.botonAccion} ${estilos.botonEliminar}`}
                                  title="Cancelar venta"
                                  onClick={() => setConfirmarElim(venta)}
                                >
                                  <Icono nombre="eliminar" tamano={15} />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )
            })
          )}
          </div> {/* fin tablaInterna */}
        </div> {/* fin tablaScroll */}

        {/* Footer con conteo */}
        <div className={estilos.piTabla}>
          <span>{ventasFiltradas.length} ventas · {ventasFiltradas.reduce((s, v) => s + v.detalles.length, 0)} líneas</span>
        </div>
      </section>

      {/* ---- Modal detalle ---- */}
      <Modal
        abierto={ventaDetalle !== null}
        titulo={ventaDetalle ? `Detalle de venta — ${ventaDetalle.id}` : ''}
        onCerrar={() => setVentaDetalle(null)}
        ancho="mediano"
      >
        {ventaDetalle && (
          <div className={estilos.detalleModal}>
            <div className={estilos.detalleGrid}>
              <div><span>Fecha</span><strong>{formatearFecha(ventaDetalle.fecha)}</strong></div>
              <div><span>Total</span><strong>{fmt.format(ventaDetalle.total)}</strong></div>
              <div><span>Método de pago</span><strong>{etiquetaMetodo[ventaDetalle.metodoPago]}</strong></div>
              <div><span>Tipo</span>
                <strong>{ventaDetalle.esCredito ? 'Venta a crédito' : 'Venta contado'}</strong>
              </div>
              {ventaDetalle.clienteId && (
                <div><span>Cliente</span>
                  <strong>{clientePorId[ventaDetalle.clienteId]?.nombre ?? 'No registrado'}</strong>
                </div>
              )}
            </div>
            <h3>Productos</h3>
            <div className={estilos.tablaDetalle}>
              <div className={`${estilos.filaDetalleModal} ${estilos.filaDetalleHead}`}>
                <span>Producto</span><span>Cantidad</span><span>Precio unit.</span><span>Subtotal</span>
              </div>
              {ventaDetalle.detalles.map(d => (
                <div className={estilos.filaDetalleModal} key={d.id}>
                  <span>{productoPorId[d.productoId]?.nombre ?? d.productoId}</span>
                  <span>{d.cantidad}</span>
                  <span>{fmt.format(d.precioUnitario)}</span>
                  <span>{fmt.format(d.cantidad * d.precioUnitario)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Modal>

      {/* ---- Modal confirmar eliminar ---- */}
      <Modal
        abierto={confirmarElim !== null}
        titulo="Cancelar venta"
        onCerrar={() => setConfirmarElim(null)}
        ancho="pequeno"
      >
        {confirmarElim && (
          <div className={estilos.confirmarElim}>
            <p>¿Cancelar la venta <strong>{confirmarElim.numeroFactura}</strong> del {formatearFecha(confirmarElim.fecha)}? Los productos regresarán al inventario.</p>
            <div className={estilos.botonesConfirmar}>
              <button type="button" className={estilos.botonSecundario} onClick={() => setConfirmarElim(null)}>Volver</button>
              <button type="button" className={estilos.botonPeligro} onClick={() => eliminarVenta(confirmarElim.id)}>Cancelar venta</button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  )
}
