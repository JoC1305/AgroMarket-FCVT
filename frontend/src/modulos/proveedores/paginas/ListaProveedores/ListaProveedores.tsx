import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../../hooks/useAuth'
import { usePermiso } from '../../../../hooks/usePermiso'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import { RolUsuario } from '../../../../constantes/roles'
import { RUTAS } from '../../../../constantes/rutas'
import type { Proveedor } from '../../../../tipos/proveedor.tipos'
import type { Compra } from '../../../../tipos/compra.tipos'
import type { Producto } from '../../../../tipos/producto.tipos'
import * as proveedorServicio from '../../../../servicios/proveedor.servicio'
import { Icono } from '../../../../componentes/comunes/Icono/Icono'
import { Modal } from '../../../../componentes/comunes/Modal/Modal'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import { useColecciones } from '../../../../hooks/useColecciones'
import { mensajeError } from '../../../../servicios/http'
import estilos from './ListaProveedores.module.css'

/* ------------------------------------------------------------------ */
const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

function formatearFecha(iso: string) {
  return new Intl.DateTimeFormat('es-EC', {
    day: '2-digit', month: 'short', year: 'numeric',
  }).format(new Date(iso))
}

function iniciales(nombre: string) {
  return nombre.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase()
}

export function ListaProveedores() {
  const { usuario }             = useAuth()
  const navegar                 = useNavigate()
  const { mostrarNotificacion } = useNotificacion()
  const puedeCrear    = usePermiso('proveedores', 'crear')
  const puedeEditar   = usePermiso('proveedores', 'editar')
  const esAdmin       = usuario?.rol === RolUsuario.Administrador

  /* ---- Datos desde la API ---- */
  const datos = useColecciones(['proveedores', 'compras', 'productos'])
  const [proveedores, setProveedores] = useState<Proveedor[]>([])
  useEffect(() => setProveedores(datos.proveedores), [datos.proveedores])

  /* Mapas de acceso rápido */
  const comprasPorProveedor = useMemo(() => {
    const mapa: Record<string, Compra[]> = {}
    datos.compras.forEach(c => { (mapa[c.proveedorId] ??= []).push(c) })
    return mapa
  }, [datos.compras])

  const productoPorId: Record<string, Producto> = useMemo(
    () => Object.fromEntries(datos.productos.map(p => [p.id, p])), [datos.productos])

  /* Todas las categorías únicas de suministros disponibles */
  const todasCategorias = useMemo(
    () => [...new Set(proveedores.flatMap(p => p.suministros))].sort(), [proveedores])

  /* ---- Filtros ---- */
  const [busqueda, setBusqueda]           = useState('')
  const [suministroFiltro, setSuministro] = useState('todos')

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return proveedores.filter(p => {
      const matchBusqueda = !q ||
        p.nombre.toLowerCase().includes(q) ||
        p.ruc.includes(q) ||
        p.correo.toLowerCase().includes(q)
      const matchSuministro = suministroFiltro === 'todos' ||
        p.suministros.includes(suministroFiltro)
      return matchBusqueda && matchSuministro
    })
  }, [proveedores, busqueda, suministroFiltro])

  const paginacion = usePaginacion(filtrados, 10)

  /* ---- Métricas ---- */
  const totalProveedores  = proveedores.length
  const proveedoresActivos = proveedores.filter(p => p.activo).length

  /* ---- Datos calculados por proveedor ---- */
  function cantidadCompras(id: string)  { return comprasPorProveedor[id]?.length ?? 0 }
  function montoTotal(id: string)       { return comprasPorProveedor[id]?.reduce((s, c) => s + c.total, 0) ?? 0 }
  function ultimaCompra(id: string): string | null {
    const lista = comprasPorProveedor[id]
    if (!lista || lista.length === 0) return null
    return lista.reduce((max, c) => c.fecha > max ? c.fecha : max, lista[0].fecha)
  }

  /* ---- Modales ---- */
  const [proveedorDetalle, setProveedorDetalle] = useState<Proveedor | null>(null)
  const [proveedorEditar,  setProveedorEditar]  = useState<Proveedor | null>(null)
  const [confirmarElim,    setConfirmarElim]    = useState<Proveedor | null>(null)

  /* ---- Formulario editar ---- */
  const [formEditar, setFormEditar]         = useState({ nombre: '', telefono: '', correo: '', suministros: '' })
  const [erroresEditar, setErroresEditar]   = useState<Record<string, string>>({})
  const [guardandoEditar, setGuardandoEditar] = useState(false)

  function abrirEditar(p: Proveedor) {
    setProveedorEditar(p)
    setFormEditar({
      nombre:      p.nombre,
      telefono:    p.telefono,
      correo:      p.correo,
      suministros: p.suministros.join(', '),
    })
    setErroresEditar({})
  }

  async function guardarEdicion() {
    const e: Record<string, string> = {}
    if (!formEditar.nombre.trim()) e.nombre = 'El nombre es obligatorio.'
    if (Object.keys(e).length > 0) { setErroresEditar(e); return }
    setGuardandoEditar(true)
    try {
      const suministros = formEditar.suministros
        .split(',').map(s => s.trim()).filter(Boolean)
      const actualizado = await proveedorServicio.actualizar(proveedorEditar!.id, {
        nombre:      formEditar.nombre.trim(),
        telefono:    formEditar.telefono.trim(),
        correo:      formEditar.correo.trim(),
        suministros,
      })
      setProveedores(prev => prev.map(p => p.id === actualizado.id ? actualizado : p))
      mostrarNotificacion('Proveedor actualizado', 'exito')
      setProveedorEditar(null)
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo actualizar el proveedor'), 'error')
    } finally {
      setGuardandoEditar(false)
    }
  }

  /* ---- Eliminar ---- */
  async function eliminarProveedor(id: string) {
    try {
      await proveedorServicio.eliminar(id)
      setProveedores(prev => prev.filter(p => p.id !== id))
      mostrarNotificacion('Proveedor eliminado', 'exito')
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo eliminar el proveedor'), 'error')
    } finally {
      setConfirmarElim(null)
    }
  }

  /* ---- Toggle activo (solo admin) ---- */
  async function toggleActivo(proveedor: Proveedor) {
    try {
      const actualizado = await proveedorServicio.toggleActivo(proveedor.id)
      setProveedores(prev => prev.map(p => p.id === actualizado.id ? actualizado : p))
      mostrarNotificacion(actualizado.activo ? 'Proveedor activado' : 'Proveedor desactivado', 'exito')
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo cambiar el estado'), 'error')
    }
  }

  /* ---- Exportar CSV ---- */
  function exportarCSV() {
    const filas = [
      ['Nombre', 'RUC', 'Teléfono', 'Correo', 'Suministros', 'Compras', 'Monto total', 'Activo'],
      ...filtrados.map(p => [
        p.nombre, p.ruc, p.telefono, p.correo,
        p.suministros.join(' | '),
        String(cantidadCompras(p.id)),
        fmt.format(montoTotal(p.id)),
        p.activo ? 'Sí' : 'No',
      ])
    ]
    const csv = filas.map(f => f.map(v => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'proveedores.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  /* ---------------------------------------------------------------- */
  return (
    <div className={estilos.pagina}>

      {/* Encabezado */}
      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Principal / Proveedores</p>
          <h1>Proveedores</h1>
          <p className={estilos.subtitulo}>Gestione la base de datos de sus socios comerciales y suministros.</p>
        </div>
        <div className={estilos.accionesEncabezado}>
          <button type="button" className={estilos.botonSecundario} onClick={exportarCSV}>
            <Icono nombre="descargar" tamano={14} /> Exportar
          </button>
          {puedeCrear && (
            <button type="button" className={estilos.botonPrimario}
              onClick={() => navegar(RUTAS.proveedoresNuevo)}>
              <Icono nombre="mas" tamano={14} /> Nuevo proveedor
            </button>
          )}
        </div>
      </div>

      {/* ---- Métricas ---- */}
      <section className={estilos.grillametrica} aria-label="Resumen de proveedores">
        <article className={`${estilos.tarjeta} ${estilos.tarjetaVerde}`}>
          <div className={`${estilos.iconoTarjeta} ${estilos.iconoVerde}`}>
            <Icono nombre="proveedores" tamano={18} />
          </div>
          <span>Proveedores registrados</span>
          <strong>{totalProveedores}</strong>
        </article>
        <article className={`${estilos.tarjeta} ${estilos.tarjetaTeal}`}>
          <div className={`${estilos.iconoTarjeta} ${estilos.iconoTeal}`}>
            <Icono nombre="inventario" tamano={18} />
          </div>
          <span>Proveedores activos</span>
          <strong>{proveedoresActivos}</strong>
        </article>
      </section>

      {/* ---- Filtros ---- */}
      <div className={estilos.toolbar}>
        <label className={estilos.campoFiltro}>
          <span>Buscar</span>
          <input type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)}
            placeholder="Nombre, RUC o correo..." />
        </label>
        <label className={estilos.campoFiltro}>
          <span>Filtrar por suministro</span>
          <select value={suministroFiltro} onChange={e => setSuministro(e.target.value)}>
            <option value="todos">Todos los suministros</option>
            {todasCategorias.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </label>
        {busqueda || suministroFiltro !== 'todos' ? (
          <button type="button" className={estilos.botonLimpiar}
            onClick={() => { setBusqueda(''); setSuministro('todos') }}>
            Limpiar filtros
          </button>
        ) : null}
        <span className={estilos.contadorResultados}>
          Mostrando {filtrados.length} de {proveedores.length} proveedores
        </span>
      </div>

      {/* ---- Tabla ---- */}
      <section className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>

            <div className={estilos.filaEncabezado}>
              <span>Proveedor</span>
              <span>RUC / Cédula</span>
              <span>Contacto</span>
              <span>Suministros</span>
              <span className={estilos.centro}>Compras</span>
              <span className={estilos.derecha}>Monto total</span>
              <span>Última compra</span>
              <span className={estilos.centro}>Acciones</span>
            </div>

            {paginacion.datosPagina.length === 0 ? (
              <p className={estilos.vacio}>No hay proveedores para los filtros seleccionados.</p>
            ) : (
              paginacion.datosPagina.map(p => {
                const ultima = ultimaCompra(p.id)
                return (
                  <div key={p.id} className={`${estilos.filaDetalle} ${!p.activo ? estilos.filaInactiva : ''}`}>

                    {/* Avatar + nombre */}
                    <div className={estilos.celdaProveedor}>
                      <div className={`${estilos.avatar} ${!p.activo ? estilos.avatarInactivo : ''}`}>
                        {iniciales(p.nombre)}
                      </div>
                      <div>
                        <strong>{p.nombre}</strong>
                        {!p.activo && <span className={estilos.badgeInactivo}>Inactivo</span>}
                      </div>
                    </div>

                    <span className={estilos.ruc}>{p.ruc}</span>

                    {/* Solo correo en la tabla */}
                    <span className={estilos.correo}>{p.correo}</span>

                    {/* Suministros como chips */}
                    <div className={estilos.suministros}>
                      {p.suministros.map(s => (
                        <span key={s} className={estilos.chipSuministro}>{s}</span>
                      ))}
                    </div>

                    <span className={estilos.centro}>{cantidadCompras(p.id)}</span>

                    <strong className={estilos.derecha}>{fmt.format(montoTotal(p.id))}</strong>

                    <span className={estilos.fecha}>
                      {ultima ? formatearFecha(ultima) : '—'}
                    </span>

                    <div className={`${estilos.acciones} ${estilos.centro}`}>
                      <button type="button" className={estilos.botonAccion} title="Ver detalle"
                        onClick={() => setProveedorDetalle(p)}>
                        <Icono nombre="ojo" tamano={15} />
                      </button>
                      {puedeEditar && (
                        <button type="button" className={estilos.botonAccion} title="Editar"
                          onClick={() => abrirEditar(p)}>
                          <Icono nombre="editar" tamano={15} />
                        </button>
                      )}
                      {esAdmin && (
                        <button type="button" className={`${estilos.botonAccion} ${estilos.botonEliminar}`}
                          title="Eliminar" onClick={() => setConfirmarElim(p)}>
                          <Icono nombre="eliminar" tamano={15} />
                        </button>
                      )}                    </div>

                  </div>
                )
              })
            )}

          </div>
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
      </section>

      {/* ---- Modal ver detalle ---- */}
      <Modal abierto={proveedorDetalle !== null} titulo={proveedorDetalle?.nombre ?? ''}
        onCerrar={() => setProveedorDetalle(null)} ancho="mediano">
        {proveedorDetalle && (() => {
          const compras  = comprasPorProveedor[proveedorDetalle.id] ?? []
          const ultima   = ultimaCompra(proveedorDetalle.id)
          const total    = montoTotal(proveedorDetalle.id)
          return (
            <div className={estilos.detalleModal}>
              <div className={estilos.detalleGrid}>
                <div><span>RUC / Cédula</span><strong>{proveedorDetalle.ruc}</strong></div>
                <div><span>Teléfono</span><strong>{proveedorDetalle.telefono}</strong></div>
                <div><span>Correo</span><strong>{proveedorDetalle.correo}</strong></div>
                <div><span>Estado</span>
                  <span className={proveedorDetalle.activo ? estilos.badgeActivo : estilos.badgeInactivo}>
                    {proveedorDetalle.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div><span>Monto total comprado</span><strong>{fmt.format(total)}</strong></div>
                <div><span>Última compra</span><strong>{ultima ? formatearFecha(ultima) : '—'}</strong></div>
                <div className={estilos.detalleFullWidth}>
                  <span>Suministros</span>
                  <div className={estilos.suministros}>
                    {proveedorDetalle.suministros.map(s => (
                      <span key={s} className={estilos.chipSuministro}>{s}</span>
                    ))}
                  </div>
                </div>
              </div>

              {compras.length > 0 && (
                <>
                  <h3 className={estilos.subtituloModal}>Historial de compras</h3>
                  <div className={estilos.tablaDetalle}>
                    <div className={`${estilos.filaDetalleModal} ${estilos.filaDetalleHead}`}>
                      <span>Fecha</span><span>Productos</span><span>Total</span>
                    </div>
                    {compras.map(c => (
                      <div className={estilos.filaDetalleModal} key={c.id}>
                        <span>{formatearFecha(c.fecha)}</span>
                        <span>
                          {c.detalles.map(d =>
                            `${(d.productoId ? productoPorId[d.productoId]?.nombre : null) ?? d.nombreProducto} x${d.cantidad}`
                          ).join(', ')}
                        </span>
                        <span>{fmt.format(c.total)}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )
        })()}
      </Modal>

      {/* ---- Modal editar ---- */}
      <Modal abierto={proveedorEditar !== null}
        titulo={`Editar — ${proveedorEditar?.nombre ?? ''}`}
        onCerrar={() => setProveedorEditar(null)} ancho="pequeno">
        {proveedorEditar && (
          <div className={estilos.formEditar}>
            {['nombre', 'telefono', 'correo'].map(campo => (
              <div key={campo} className={estilos.campo}>
                <label htmlFor={`edit-${campo}`}>
                  {campo.charAt(0).toUpperCase() + campo.slice(1)}
                  {campo === 'nombre' && <span className={estilos.requerido}> *</span>}
                </label>
                <input
                  id={`edit-${campo}`}
                  type={campo === 'correo' ? 'email' : campo === 'telefono' ? 'tel' : 'text'}
                  value={formEditar[campo as keyof typeof formEditar]}
                  onChange={e => setFormEditar(f => ({ ...f, [campo]: e.target.value }))}
                  disabled={guardandoEditar}
                />
                {erroresEditar[campo] && (
                  <span className={estilos.mensajeError}>{erroresEditar[campo]}</span>
                )}
              </div>
            ))}

            <div className={estilos.campo}>
              <label htmlFor="edit-suministros">
                Suministros <small className={estilos.ayuda}>(separados por coma)</small>
              </label>
              <input
                id="edit-suministros"
                type="text"
                value={formEditar.suministros}
                onChange={e => setFormEditar(f => ({ ...f, suministros: e.target.value }))}
                placeholder="Fertilizantes, Semillas, Herramientas"
                disabled={guardandoEditar}
              />
            </div>

            {/* Toggle activo — solo admin */}
            {esAdmin && (
              <div className={estilos.campoToggle}>
                <label className={estilos.toggleLabel}>
                  <input
                    type="checkbox"
                    checked={proveedorEditar.activo}
                    onChange={() => toggleActivo(proveedorEditar)}
                    disabled={guardandoEditar}
                  />
                  <span>
                    {proveedorEditar.activo ? 'Proveedor activo' : 'Proveedor inactivo'}
                  </span>
                </label>
              </div>
            )}

            <div className={estilos.botonesConfirmar}>
              <button type="button" className={estilos.botonSecundario}
                onClick={() => setProveedorEditar(null)} disabled={guardandoEditar}>Cancelar</button>
              <button type="button" className={estilos.botonPrimario}
                onClick={guardarEdicion} disabled={guardandoEditar}>
                {guardandoEditar ? 'Guardando...' : 'Guardar cambios'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ---- Modal confirmar eliminar ---- */}
      <Modal abierto={confirmarElim !== null} titulo="Confirmar eliminación"
        onCerrar={() => setConfirmarElim(null)} ancho="pequeno">
        {confirmarElim && (
          <div className={estilos.confirmarElim}>
            <p>¿Eliminar a <strong>{confirmarElim.nombre}</strong>? Esta acción no se puede deshacer.</p>
            <div className={estilos.botonesConfirmar}>
              <button type="button" className={estilos.botonSecundario}
                onClick={() => setConfirmarElim(null)}>Cancelar</button>
              <button type="button" className={estilos.botonPeligro}
                onClick={() => eliminarProveedor(confirmarElim.id)}>Eliminar</button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  )
}
