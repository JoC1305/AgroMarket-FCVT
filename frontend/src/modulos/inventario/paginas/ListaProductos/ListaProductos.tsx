import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../../hooks/useAuth'
import { usePermiso } from '../../../../hooks/usePermiso'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { RolUsuario } from '../../../../constantes/roles'
import { RUTAS } from '../../../../constantes/rutas'
import { Icono } from '../../../../componentes/comunes/Icono/Icono'
import { Modal } from '../../../../componentes/comunes/Modal/Modal'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import * as productoServicio from '../../../../servicios/producto.servicio'
import * as categoriaServicio from '../../../../servicios/categoria.servicio'
import type { Producto } from '../../../../tipos/producto.tipos'
import type { Categoria } from '../../../../tipos/categoria.tipos'
import { mensajeError } from '../../../../servicios/http'
import estilos from './ListaProductos.module.css'

/* ------------------------------------------------------------------ */
const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

type EstadoStock = 'alto' | 'medio' | 'bajo'

function estadoStock(stock: number, minimo: number): EstadoStock {
  if (stock === 0)           return 'bajo'
  if (stock <= minimo)       return 'bajo'
  if (stock <= minimo * 1.5) return 'medio'
  return 'alto'
}

const etiquetaEstado: Record<EstadoStock, string> = { alto: 'Alto', medio: 'Medio', bajo: 'Bajo' }

/* ------------------------------------------------------------------ */
/*  Modal detalle de producto                                          */
/* ------------------------------------------------------------------ */
function DetalleProducto({ producto, categoria }: { producto: Producto; categoria?: Categoria }) {
  const estado = estadoStock(producto.stock, producto.stockMinimo)
  return (
    <div className={estilos.detalleModal}>
      <div className={estilos.detalleGrid}>
        <div className={estilos.detalleItem}><span>Código de barras</span><strong>{producto.codigoBarras}</strong></div>
        <div className={estilos.detalleItem}><span>Categoría</span><strong>{categoria?.nombre ?? '—'}</strong></div>
        <div className={estilos.detalleItem}><span>Stock actual</span><strong>{producto.stock}</strong></div>
        <div className={estilos.detalleItem}><span>Stock mínimo</span><strong>{producto.stockMinimo}</strong></div>
        <div className={estilos.detalleItem}><span>Estado de stock</span>
          <span className={`${estilos.badgeEstado} ${estilos[estado]}`}>{etiquetaEstado[estado]}</span>
        </div>
        <div className={estilos.detalleItem}><span>Precio de compra</span><strong>{fmt.format(producto.precioCompra)}</strong></div>
        <div className={estilos.detalleItem}><span>Precio de venta</span><strong>{fmt.format(producto.precioVenta)}</strong></div>
        <div className={estilos.detalleItem}><span>Ganancia por unidad</span>
          <strong className={estilos.ganancia}>{fmt.format(producto.precioVenta - producto.precioCompra)}</strong>
        </div>
        <div className={estilos.detalleItem}><span>Estado</span>
          <span className={producto.activo ? estilos.activo : estilos.inactivo}>
            {producto.activo ? 'Activo' : 'Inactivo'}
          </span>
        </div>
        <div className={estilos.detalleItem}><span>Fecha de creación</span>
          <strong>{new Date(producto.fechaCreacion).toLocaleDateString('es-EC')}</strong>
        </div>
      </div>
      {producto.descripcion && (
        <div className={estilos.descripcionDetalle}>
          <span>Descripción</span>
          <p>{producto.descripcion}</p>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Página principal                                                   */
/* ------------------------------------------------------------------ */
export function ListaProductos() {
  const { usuario } = useAuth()
  const navegar = useNavigate()
  const { mostrarNotificacion } = useNotificacion()
  const puedeCrear   = usePermiso('inventario', 'crear')
  const puedeEditar  = usePermiso('inventario', 'editar')
  const puedeEliminar = usePermiso('inventario', 'eliminar')
  const esAdmin = usuario?.rol === RolUsuario.Administrador

  const [productos, setProductos]     = useState<Producto[]>([])
  const [categorias, setCategorias]   = useState<Categoria[]>([])
  const [cargando, setCargando]       = useState(true)

  // Filtros
  const [catFiltro, setCatFiltro]     = useState('todas')
  const [estadoFiltro, setEstadoFiltro] = useState('todos')

  // Modal
  const [productoDetalle, setProductoDetalle] = useState<Producto | null>(null)
  const [confirmarEliminar, setConfirmarEliminar] = useState<Producto | null>(null)

  useEffect(() => {
    Promise.all([productoServicio.obtenerTodos(), categoriaServicio.obtenerTodas()])
      .then(([prods, cats]) => { setProductos(prods); setCategorias(cats) })
      .finally(() => setCargando(false))
  }, [])

  // Mapa id → nombre de categoría
  const catPorId = useMemo(
    () => Object.fromEntries(categorias.map(c => [c.id, c])),
    [categorias]
  )

  // Filtrado
  const filtrados = useMemo(() => {
    return productos.filter(p => {
      const matchCat    = catFiltro === 'todas' || p.idCategoria === catFiltro
      const estado      = estadoStock(p.stock, p.stockMinimo)
      const matchEstado = estadoFiltro === 'todos' || estado === estadoFiltro
      return matchCat && matchEstado
    })
  }, [productos, catFiltro, estadoFiltro])

  // Métricas
  const totalProductos   = productos.length
  const bajoStock        = productos.filter(p => p.activo && estadoStock(p.stock, p.stockMinimo) === 'bajo').length
  const valorInventario  = productos.reduce((s, p) => s + p.stock * p.precioCompra, 0)
  const utilidadesMes    = productos.reduce((s, p) => s + (p.precioVenta - p.precioCompra) * p.stock, 0)

  // Paginación
  const paginacion = usePaginacion(filtrados, 10)

  // Exportar CSV
  function exportarCSV() {
    const filas = [
      ['Nombre', 'Código de barras', 'Categoría', 'Stock', 'Stock mínimo', 'Precio compra', 'Precio venta', 'Ganancia', 'Estado'],
      ...filtrados.map(p => [
        p.nombre, p.codigoBarras ?? '',
        catPorId[p.idCategoria]?.nombre ?? '',
        String(p.stock), String(p.stockMinimo),
        fmt.format(p.precioCompra), fmt.format(p.precioVenta),
        fmt.format(p.precioVenta - p.precioCompra),
        p.activo ? 'Activo' : 'Inactivo',
      ])
    ]
    const csv = filas.map(f => f.map(c => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'inventario.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  async function eliminarProducto(id: string) {
    try {
      await productoServicio.eliminar(id)
      // En el backend "eliminar" desactiva el producto para conservar su historial de ventas y compras.
      setProductos(prev => prev.map(p => p.id === id ? { ...p, activo: false } : p))
      mostrarNotificacion('Producto desactivado correctamente', 'exito')
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo eliminar el producto'), 'error')
    } finally {
      setConfirmarEliminar(null)
    }
  }

  /* ---- ADMIN: vista en tabla ---- */
  if (esAdmin) {
    return (
      <div className={estilos.pagina}>

        {/* Encabezado + botón agregar */}
        <div className={estilos.encabezado}>
          <div>
            <p className={estilos.eyebrow}>Principal / Inventario</p>
            <h1>Administración de Inventario</h1>
          </div>
          {puedeCrear && (
            <button
              type="button"
              className={estilos.botonAgregar}
              onClick={() => navegar(RUTAS.inventarioNuevo)}
            >
              <Icono nombre="mas" tamano={16} />
              Agregar producto
            </button>
          )}
        </div>

        {/* Métricas */}
        <section className={estilos.grillametrica} aria-label="Resumen de inventario">
          <article className={`${estilos.tarjetametrica} ${estilos.verde}`}>
            <div className={`${estilos.iconometrica} ${estilos.iconoverde}`}><Icono nombre="inventario" tamano={18} /></div>
            <span>Total</span><p>Productos registrados</p>
            <strong>{totalProductos}</strong>
          </article>
          <article className={`${estilos.tarjetametrica} ${estilos.coral}`}>
            <div className={`${estilos.iconometrica} ${estilos.iconocoral}`}><Icono nombre="alertas" tamano={18} /></div>
            <span>Alertas</span><p>Productos con stock bajo</p>
            <strong>{bajoStock}</strong>
          </article>
          <article className={`${estilos.tarjetametrica} ${estilos.teal}`}>
            <div className={`${estilos.iconometrica} ${estilos.iconoteal}`}><Icono nombre="proveedores" tamano={18} /></div>
            <span>Inventario</span><p>Valor del inventario</p>
            <strong>{fmt.format(valorInventario)}</strong>
          </article>
          <article className={`${estilos.tarjetametrica} ${estilos.slate}`}>
            <div className={`${estilos.iconometrica} ${estilos.iconoslate}`}><Icono nombre="tendencia" tamano={18} /></div>
            <span>Potencial</span><p>Utilidades estimadas</p>
            <strong>{fmt.format(utilidadesMes)}</strong>
          </article>
        </section>

        {/* Barra de filtros */}
        <div className={estilos.toolbar}>
          <select value={catFiltro} onChange={e => setCatFiltro(e.target.value)} aria-label="Filtrar por categoría">
            <option value="todas">Todas las categorías</option>
            {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
          <select value={estadoFiltro} onChange={e => setEstadoFiltro(e.target.value)} aria-label="Filtrar por estado de stock">
            <option value="todos">Estado de stock</option>
            <option value="alto">Alto</option>
            <option value="medio">Medio</option>
            <option value="bajo">Bajo</option>
          </select>
          <button type="button" className={estilos.botonSecundario} onClick={exportarCSV}>
            <Icono nombre="descargar" tamano={14} /> Exportar
          </button>
        </div>

        {/* Tabla */}
        <section className={estilos.panelTabla}>
          {cargando ? (
            <p className={estilos.vacio}>Cargando productos...</p>
          ) : (
            <>
              <div className={estilos.tablaScrollable} role="table" aria-label="Productos">
                <div className={`${estilos.filaTabla} ${estilos.filaEncabezado}`} role="row">
                  <span>Nombre</span>
                  <span className={estilos.centro}>Stock</span>
                  <span className={estilos.centro}>Estado</span>
                  <span className={estilos.derecha}>P. Compra</span>
                  <span className={estilos.derecha}>P. Venta</span>
                  <span className={estilos.derecha}>Ganancia</span>
                  <span className={estilos.centro}>Acciones</span>
                </div>

                {paginacion.datosPagina.length === 0 ? (
                  <p className={estilos.vacio}>No se encontraron productos.</p>
                ) : (
                  paginacion.datosPagina.map(p => {
                    const estado = estadoStock(p.stock, p.stockMinimo)
                    return (
                      <div className={estilos.filaTabla} role="row" key={p.id}>
                        <div className={estilos.celdaNombre}>
                          <strong>{p.nombre}</strong>
                          <small>{catPorId[p.idCategoria]?.nombre ?? ''}</small>
                        </div>
                        <span className={`${estilos.centro} ${p.stock === 0 ? estilos.stockCero : ''}`}>{p.stock}</span>
                        <div className={estilos.centro}>
                          <span className={`${estilos.badgeEstado} ${estilos[estado]}`}>{etiquetaEstado[estado]}</span>
                        </div>
                        <span className={estilos.derecha}>{fmt.format(p.precioCompra)}</span>
                        <span className={estilos.derecha}>{fmt.format(p.precioVenta)}</span>
                        <strong className={`${estilos.derecha} ${estilos.ganancia}`}>{fmt.format(p.precioVenta - p.precioCompra)}</strong>
                        <div className={`${estilos.acciones} ${estilos.centro}`}>
                          <button type="button" className={estilos.botonAccion} title="Ver detalles" onClick={() => setProductoDetalle(p)}>
                            <Icono nombre="ojo" tamano={15} />
                          </button>
                          {puedeEditar && (
                            <button type="button" className={estilos.botonAccion} title="Editar" onClick={() => navegar(RUTAS.inventarioEditar(p.id))}>
                              <Icono nombre="editar" tamano={15} />
                            </button>
                          )}
                          {puedeEliminar && (
                            <button type="button" className={`${estilos.botonAccion} ${estilos.botonEliminar}`} title="Eliminar" onClick={() => setConfirmarEliminar(p)}>
                              <Icono nombre="eliminar" tamano={15} />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>

              <Paginacion
                pagina={paginacion.pagina}
                totalPaginas={paginacion.totalPaginas}
                total={filtrados.length}
                tamanoPagina={10}
                onIrAPagina={paginacion.irAPagina}
                onSiguiente={paginacion.paginaSiguiente}
                onAnterior={paginacion.paginaAnterior}
              />
            </>
          )}
        </section>

        {/* Modal detalle */}
        <Modal
          abierto={productoDetalle !== null}
          titulo={productoDetalle?.nombre ?? ''}
          onCerrar={() => setProductoDetalle(null)}
          ancho="mediano"
        >
          {productoDetalle && (
            <DetalleProducto
              producto={productoDetalle}
              categoria={catPorId[productoDetalle.idCategoria]}
            />
          )}
        </Modal>

        {/* Modal confirmar eliminar */}
        <Modal
          abierto={confirmarEliminar !== null}
          titulo="Confirmar eliminación"
          onCerrar={() => setConfirmarEliminar(null)}
          ancho="pequeno"
        >
          {confirmarEliminar && (
            <div className={estilos.confirmarEliminar}>
              <p>¿Eliminar <strong>{confirmarEliminar.nombre}</strong>? Esta acción no se puede deshacer.</p>
              <div className={estilos.botonesConfirmar}>
                <button type="button" className={estilos.botonSecundario} onClick={() => setConfirmarEliminar(null)}>Cancelar</button>
                <button type="button" className={estilos.botonPeligro} onClick={() => eliminarProducto(confirmarEliminar.id)}>Eliminar</button>
              </div>
            </div>
          )}
        </Modal>

      </div>
    )
  }

  /* ---- VENDEDOR: vista en tarjetas ---- */
  return (
    <div className={estilos.pagina}>

      {/* Encabezado + botón agregar */}
      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Inventario</p>
          <h1>Control de productos</h1>
        </div>
        {puedeCrear && (
          <button
            type="button"
            className={estilos.botonAgregar}
            onClick={() => navegar(RUTAS.inventarioNuevo)}
          >
            <Icono nombre="mas" tamano={16} />
            Nuevo producto
          </button>
        )}
      </div>

      {/* Métricas vendedor: solo 2 tarjetas */}
      <section className={`${estilos.grillametrica} ${estilos.grilla2}`} aria-label="Resumen">
        <article className={`${estilos.tarjetametrica} ${estilos.verde}`}>
          <div className={`${estilos.iconometrica} ${estilos.iconoverde}`}><Icono nombre="producto" tamano={18} /></div>
          <span>Total</span><p>Productos</p>
          <strong>{filtrados.length}</strong>
        </article>
        <article className={`${estilos.tarjetametrica} ${estilos.coral}`}>
          <div className={`${estilos.iconometrica} ${estilos.iconocoral}`}><Icono nombre="alertas" tamano={18} /></div>
          <span>Alertas</span><p>Stock bajo</p>
          <strong>{filtrados.filter(p => estadoStock(p.stock, p.stockMinimo) === 'bajo').length}</strong>
        </article>
      </section>

      {/* Barra de filtros */}
      <div className={estilos.toolbar}>
        <select value={catFiltro} onChange={e => setCatFiltro(e.target.value)} aria-label="Filtrar por categoría">
          <option value="todas">Todas las categorías</option>
          {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <select value={estadoFiltro} onChange={e => setEstadoFiltro(e.target.value)} aria-label="Estado de stock">
          <option value="todos">Estado de stock</option>
          <option value="alto">Alto</option>
          <option value="medio">Medio</option>
          <option value="bajo">Bajo</option>
        </select>
        <button type="button" className={estilos.botonSecundario} onClick={exportarCSV}>
          <Icono nombre="descargar" tamano={14} /> Exportar
        </button>
      </div>

      {/* Tarjetas de productos */}
      {cargando ? (
        <p className={estilos.vacio}>Cargando productos...</p>
      ) : filtrados.length === 0 ? (
        <p className={estilos.vacio}>No se encontraron productos para esos filtros.</p>
      ) : (
        <section className={estilos.grillaProductos} aria-label="Productos">
          {filtrados.map(p => {
            const estado = estadoStock(p.stock, p.stockMinimo)
            return (
              <article className={estilos.tarjetaProducto} key={p.id}>
                <div className={estilos.tarjetaEncabezado}>
                  <div className={estilos.tarjetaTitulo}>
                    <div className={estilos.tarjetaIcono}><Icono nombre="producto" tamano={22} /></div>
                    <div>
                      <h3>{p.nombre}</h3>
                      <p className={estilos.categoriaNombre}>{catPorId[p.idCategoria]?.nombre ?? ''}</p>
                    </div>
                  </div>
                  <span className={`${estilos.badgeEstado} ${estilos[estado]}`}>{etiquetaEstado[estado]}</span>
                </div>

                <div className={estilos.tarjetaMeta}>
                  <div><span>Stock</span><strong>{p.stock}/{p.stockMinimo}</strong></div>
                  <div><span>Precio venta</span><strong>{fmt.format(p.precioVenta)}</strong></div>
                </div>

                <div className={estilos.tarjetaPie}>
                  {p.descripcion && <p className={estilos.descripcionCorta}>{p.descripcion}</p>}
                  <div className={estilos.tarjetaAcciones}>
                    {puedeEditar && (
                      <button type="button" className={estilos.botonSecundario} onClick={() => navegar(RUTAS.inventarioEditar(p.id))}>
                        <Icono nombre="editar" tamano={14} /> Editar
                      </button>
                    )}
                    <button type="button" className={estilos.botonVerDetalle} onClick={() => setProductoDetalle(p)}>
                      <Icono nombre="ojo" tamano={14} /> Ver detalle
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </section>
      )}

      {/* Modal detalle */}
      <Modal
        abierto={productoDetalle !== null}
        titulo={productoDetalle?.nombre ?? ''}
        onCerrar={() => setProductoDetalle(null)}
        ancho="mediano"
      >
        {productoDetalle && (
          <DetalleProducto
            producto={productoDetalle}
            categoria={catPorId[productoDetalle.idCategoria]}
          />
        )}
      </Modal>

    </div>
  )
}
