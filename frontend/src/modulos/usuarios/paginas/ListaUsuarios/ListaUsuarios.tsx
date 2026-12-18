import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import { RolUsuario } from '../../../../constantes/roles'
import { RUTAS } from '../../../../constantes/rutas'
import type { Usuario } from '../../../../tipos/usuario.tipos'
import * as usuarioServicio from '../../../../servicios/usuario.servicio'
import { Icono } from '../../../../componentes/comunes/Icono/Icono'
import { Modal } from '../../../../componentes/comunes/Modal/Modal'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import { useColecciones } from '../../../../hooks/useColecciones'
import { useAuth } from '../../../../hooks/useAuth'
import { mensajeError } from '../../../../servicios/http'
import estilos from './ListaUsuarios.module.css'

/* ------------------------------------------------------------------ */
function formatearFecha(iso: string) {
  return new Intl.DateTimeFormat('es-EC', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))
}

function iniciales(nombre: string) {
  return nombre.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase()
}

type OrdenUsuario = 'nombre-asc' | 'nombre-desc'

export function ListaUsuarios() {
  const navegar                 = useNavigate()
  const { mostrarNotificacion } = useNotificacion()

  const { usuario: sesion }     = useAuth()

  /* ---- Datos desde la API ---- */
  const datos = useColecciones(['usuarios', 'ventas'])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  useEffect(() => setUsuarios(datos.usuarios), [datos.usuarios])

  /* Ventas registradas por cada usuario */
  const ventasPorUsuario = useMemo(() => {
    const mapa: Record<string, number> = {}
    datos.ventas.forEach(v => { mapa[v.usuarioId] = (mapa[v.usuarioId] ?? 0) + 1 })
    return mapa
  }, [datos.ventas])

  /* ---- Filtros ---- */
  const [busqueda, setBusqueda]   = useState('')
  const [rolFiltro, setRolFiltro] = useState<RolUsuario | 'todos'>('todos')
  const [orden, setOrden]         = useState<OrdenUsuario>('nombre-asc')

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return usuarios
      .filter(u => {
        const matchBusqueda = !q ||
          u.nombre.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q) ||
          (u.cedula ?? '').includes(q)
        const matchRol = rolFiltro === 'todos' || u.rol === rolFiltro
        return matchBusqueda && matchRol
      })
      .sort((a, b) =>
        orden === 'nombre-asc'
          ? a.nombre.localeCompare(b.nombre)
          : b.nombre.localeCompare(a.nombre)
      )
  }, [usuarios, busqueda, rolFiltro, orden])

  const paginacion = usePaginacion(filtrados, 10)

  /* ---- Métricas ---- */
  // Vendedor con más ventas del mes actual
  const vendedorTopMes = useMemo(() => {
    const hoy = new Date()
    const ventasMes = datos.ventas.filter(v => {
      const d = new Date(v.fecha)
      return d.getMonth() === hoy.getMonth() && d.getFullYear() === hoy.getFullYear()
    })
    const conteo: Record<string, number> = {}
    ventasMes.forEach(v => { conteo[v.usuarioId] = (conteo[v.usuarioId] ?? 0) + 1 })
    const topId = Object.entries(conteo).sort(([,a],[,b]) => b - a)[0]?.[0]
    if (!topId) return null
    const u = usuarios.find(u => u.id === topId)
    return u ? { usuario: u, ventas: conteo[topId] } : null
  }, [usuarios, datos.ventas])

  const totalUsuarios = usuarios.length

  /* ---- Modales ---- */
  const [usuarioDetalle, setUsuarioDetalle] = useState<Usuario | null>(null)
  const [usuarioEditar,  setUsuarioEditar]  = useState<Usuario | null>(null)
  const [confirmarElim,  setConfirmarElim]  = useState<Usuario | null>(null)

  /* ---- Formulario editar ---- */
  const [formEditar, setFormEditar] = useState({
    nombre: '', telefono: '', email: '', activo: true,
  })
  const [erroresEditar, setErroresEditar] = useState<Record<string, string>>({})
  const [guardandoEditar, setGuardandoEditar] = useState(false)

  function abrirEditar(u: Usuario) {
    setUsuarioEditar(u)
    setFormEditar({ nombre: u.nombre, telefono: u.telefono ?? '', email: u.email, activo: u.activo })
    setErroresEditar({})
  }

  async function guardarEdicion() {
    const e: Record<string, string> = {}
    if (!formEditar.nombre.trim()) e.nombre = 'El nombre es obligatorio.'
    if (Object.keys(e).length > 0) { setErroresEditar(e); return }
    setGuardandoEditar(true)
    try {
      const actualizado = await usuarioServicio.actualizar(usuarioEditar!.id, {
        nombre:   formEditar.nombre.trim(),
        telefono: formEditar.telefono.trim(),
        email:    formEditar.email.trim(),
        activo:   formEditar.activo,
      })
      setUsuarios(prev => prev.map(u => u.id === actualizado.id ? actualizado : u))
      mostrarNotificacion('Usuario actualizado', 'exito')
      setUsuarioEditar(null)
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo actualizar el usuario'), 'error')
    } finally {
      setGuardandoEditar(false)
    }
  }

  /* ---- Eliminar ---- */
  async function eliminarUsuario(id: string) {
    try {
      await usuarioServicio.eliminar(id)
      setUsuarios(prev => prev.filter(u => u.id !== id))
      mostrarNotificacion('Usuario eliminado', 'exito')
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo eliminar el usuario'), 'error')
    } finally {
      setConfirmarElim(null)
    }
  }

  /* ---- Exportar CSV ---- */
  function exportarCSV() {
    const filas = [
      ['Nombre', 'Correo', 'Cédula', 'Teléfono', 'Rol', 'Ventas', 'Estado'],
      ...filtrados.map(u => [
        u.nombre, u.email, u.cedula ?? '', u.telefono ?? '',
        usuarioServicio.etiquetaRol(u.rol),
        String(ventasPorUsuario[u.id] ?? 0),
        u.activo ? 'Activo' : 'Inactivo',
      ])
    ]
    const csv = filas.map(f => f.map(v => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    a.download = 'usuarios.csv'
    a.click()
    URL.revokeObjectURL(a.href)
  }

  /* ---------------------------------------------------------------- */
  return (
    <div className={estilos.pagina}>

      {/* Encabezado */}
      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Principal / Usuarios</p>
          <h1>Administración de Usuarios</h1>
        </div>
        <div className={estilos.accionesEncabezado}>
          <button type="button" className={estilos.botonSecundario} onClick={exportarCSV}>
            <Icono nombre="descargar" tamano={14} /> Exportar
          </button>
          <button type="button" className={estilos.botonPrimario}
            onClick={() => navegar(RUTAS.usuariosNuevo)}>
            <Icono nombre="mas" tamano={14} /> Nuevo usuario
          </button>
        </div>
      </div>

      {/* ---- Tarjetas ---- */}
      <section className={estilos.grillametrica} aria-label="Resumen de usuarios">
        <article className={`${estilos.tarjeta} ${estilos.tarjetaDestacada}`}>
          <div className={`${estilos.iconoTarjeta} ${estilos.iconoVerde}`}>
            <Icono nombre="ventas" tamano={20} />
          </div>
          <span>Usuario con más ventas</span>
          {vendedorTopMes ? (
            <>
              <strong className={estilos.nombreTop}>{vendedorTopMes.usuario.nombre}</strong>
              <p>{vendedorTopMes.ventas} ventas este mes</p>
            </>
          ) : (
            <strong>—</strong>
          )}
        </article>
        <article className={`${estilos.tarjeta} ${estilos.tarjetaSimple}`}>
          <div className={`${estilos.iconoTarjeta} ${estilos.iconoTeal}`}>
            <Icono nombre="usuarios" tamano={20} />
          </div>
          <span>Total usuarios</span>
          <strong>{totalUsuarios}</strong>
        </article>
      </section>

      {/* ---- Filtros ---- */}
      <div className={estilos.toolbar}>
        <label className={estilos.campoFiltro}>
          <span>Buscar</span>
          <input type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)}
            placeholder="Nombre, correo o cédula..." />
        </label>
        <label className={estilos.campoFiltro}>
          <span>Filtrar por rol</span>
          <select value={rolFiltro} onChange={e => setRolFiltro(e.target.value as RolUsuario | 'todos')}>
            <option value="todos">Todos los roles</option>
            <option value={RolUsuario.Administrador}>Administrador</option>
            <option value={RolUsuario.Vendedor}>Vendedor</option>
          </select>
        </label>
        <label className={estilos.campoFiltro}>
          <span>Ordenar</span>
          <select value={orden} onChange={e => setOrden(e.target.value as OrdenUsuario)}>
            <option value="nombre-asc">Nombre A-Z</option>
            <option value="nombre-desc">Nombre Z-A</option>
          </select>
        </label>
      </div>

      {/* ---- Tabla ---- */}
      <section className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>

            <div className={estilos.filaEncabezado}>
              <span>Usuario</span>
              <span>Rol</span>
              <span>Correo</span>
              <span className={estilos.centro}>Ventas</span>
              <span className={estilos.centro}>Estado</span>
              <span className={estilos.centro}>Acciones</span>
            </div>

            {paginacion.datosPagina.length === 0 ? (
              <p className={estilos.vacio}>No hay usuarios para los filtros seleccionados.</p>
            ) : (
              paginacion.datosPagina.map(u => (
                <div key={u.id} className={`${estilos.filaDetalle} ${!u.activo ? estilos.filaInactiva : ''}`}>

                  <div className={estilos.celdaUsuario}>
                    <div className={`${estilos.avatar} ${!u.activo ? estilos.avatarInactivo : ''}`}>
                      {iniciales(u.nombre)}
                    </div>
                    <div>
                      <strong>{u.nombre}</strong>
                    </div>
                  </div>

                  <div>
                    <span className={`${estilos.badgeRol} ${u.rol === RolUsuario.Administrador ? estilos.badgeAdmin : estilos.badgeVendedor}`}>
                      {usuarioServicio.etiquetaRol(u.rol)}
                    </span>
                  </div>

                  <span>{u.email}</span>

                  <span className={estilos.centro}>{ventasPorUsuario[u.id] ?? 0}</span>

                  <div className={estilos.centro}>
                    <span className={`${estilos.badge} ${u.activo ? estilos.badgeActivo : estilos.badgeInactivo}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </div>

                  <div className={`${estilos.acciones} ${estilos.centro}`}>
                    <button type="button" className={estilos.botonAccion} title="Ver detalle"
                      onClick={() => setUsuarioDetalle(u)}>
                      <Icono nombre="ojo" tamano={15} />
                    </button>
                    <button type="button" className={estilos.botonAccion} title="Editar"
                      onClick={() => abrirEditar(u)}>
                      <Icono nombre="editar" tamano={15} />
                    </button>
                    {u.id !== sesion?.id && (
                      <button type="button"
                        className={`${estilos.botonAccion} ${estilos.botonEliminar}`}
                        title="Eliminar"
                        onClick={() => setConfirmarElim(u)}>
                        <Icono nombre="eliminar" tamano={15} />
                      </button>
                    )}
                  </div>

                </div>
              ))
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
      <Modal abierto={usuarioDetalle !== null} titulo={usuarioDetalle?.nombre ?? ''}
        onCerrar={() => setUsuarioDetalle(null)} ancho="pequeno">
        {usuarioDetalle && (
          <div className={estilos.detalleModal}>
            <div className={estilos.detalleGrid}>
              <div><span>Correo</span><strong>{usuarioDetalle.email}</strong></div>
              <div><span>Cédula</span><strong>{usuarioDetalle.cedula ?? '—'}</strong></div>
              <div><span>Teléfono</span><strong>{usuarioDetalle.telefono ?? '—'}</strong></div>
              <div><span>Rol</span>
                <span className={`${estilos.badgeRol} ${usuarioDetalle.rol === RolUsuario.Administrador ? estilos.badgeAdmin : estilos.badgeVendedor}`}>
                  {usuarioServicio.etiquetaRol(usuarioDetalle.rol)}
                </span>
              </div>
              <div><span>Estado</span>
                <span className={`${estilos.badge} ${usuarioDetalle.activo ? estilos.badgeActivo : estilos.badgeInactivo}`}>
                  {usuarioDetalle.activo ? 'Activo' : 'Inactivo'}
                </span>
              </div>
              <div><span>Último acceso</span>
                <strong>{usuarioDetalle.ultimoAcceso ? formatearFecha(usuarioDetalle.ultimoAcceso) : '—'}</strong>
              </div>
              <div><span>Ventas realizadas</span>
                <strong>{ventasPorUsuario[usuarioDetalle.id] ?? 0}</strong>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ---- Modal editar ---- */}
      <Modal abierto={usuarioEditar !== null}
        titulo={`Editar — ${usuarioEditar?.nombre ?? ''}`}
        onCerrar={() => setUsuarioEditar(null)} ancho="pequeno">
        {usuarioEditar && (
          <div className={estilos.formEditar}>
            {(['nombre', 'telefono', 'email'] as const).map(campo => (
              <div key={campo} className={estilos.campo}>
                <label htmlFor={`edit-${campo}`}>
                  {campo === 'nombre' ? 'Nombre' : campo === 'telefono' ? 'Teléfono' : 'Correo'}
                  {campo === 'nombre' && <span className={estilos.requerido}> *</span>}
                </label>
                <input
                  id={`edit-${campo}`}
                  type={campo === 'email' ? 'email' : campo === 'telefono' ? 'tel' : 'text'}
                  value={formEditar[campo]}
                  onChange={e => setFormEditar(f => ({ ...f, [campo]: e.target.value }))}
                  disabled={guardandoEditar}
                />
                {erroresEditar[campo] && (
                  <span className={estilos.mensajeError}>{erroresEditar[campo]}</span>
                )}
              </div>
            ))}

            <div className={estilos.campoToggle}>
              <label className={estilos.toggleLabel}>
                <input type="checkbox" checked={formEditar.activo}
                  onChange={e => setFormEditar(f => ({ ...f, activo: e.target.checked }))}
                  disabled={guardandoEditar} />
                <span>{formEditar.activo ? 'Usuario activo' : 'Usuario inactivo'}</span>
              </label>
            </div>

            <div className={estilos.botonesConfirmar}>
              <button type="button" className={estilos.botonSecundario}
                onClick={() => setUsuarioEditar(null)} disabled={guardandoEditar}>Cancelar</button>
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
                onClick={() => eliminarUsuario(confirmarElim.id)}>Eliminar</button>
            </div>
          </div>
        )}
      </Modal>

    </div>
  )
}
