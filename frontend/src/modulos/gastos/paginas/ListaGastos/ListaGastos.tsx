import { useState, useMemo, useEffect } from 'react'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import { useColecciones } from '../../../../hooks/useColecciones'
import { hoyISO, fechaLocalISO } from '../../../../hooks/useFiltroFecha'
import { CategoriaGasto, type Gasto } from '../../../../tipos/gasto.tipos'
import * as gastoServicio from '../../../../servicios/gasto.servicio'
import { Icono } from '../../../../componentes/comunes/Icono/Icono'
import { Modal } from '../../../../componentes/comunes/Modal/Modal'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import { mensajeError } from '../../../../servicios/http'
import estilos from './ListaGastos.module.css'

// Gastos operativos del local (luz, agua, transporte...). Alimentan los reportes de
// Ingresos y Gastos, Flujo de Caja y Cierre Diario. Solo el administrador entra aquí.

interface FormGasto {
  descripcion: string
  monto: string
  categoria: CategoriaGasto
  fecha: string // YYYY-MM-DD
}

const formVacio = (): FormGasto => ({ descripcion: '', monto: '', categoria: CategoriaGasto.Operativo, fecha: hoyISO() })

const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

// Mediodía local: evita que la fecha cambie de día al convertirla a UTC
const aIsoMediodia = (fecha: string) => new Date(`${fecha}T12:00:00`).toISOString()

function validar(f: FormGasto): Partial<Record<keyof FormGasto, string>> {
  const e: Partial<Record<keyof FormGasto, string>> = {}
  if (!f.descripcion.trim()) e.descripcion = 'La descripción es obligatoria.'
  const monto = Number(f.monto)
  if (!f.monto || Number.isNaN(monto) || monto <= 0) e.monto = 'Ingresa un monto mayor que 0.'
  if (!f.fecha) e.fecha = 'La fecha es obligatoria.'
  return e
}

export function ListaGastos() {
  const { mostrarNotificacion } = useNotificacion()

  const datos = useColecciones(['gastos'])
  const [gastos, setGastos] = useState<Gasto[]>([])
  useEffect(() => setGastos(datos.gastos), [datos.gastos])

  /* ---- Filtros ---- */
  const [busqueda, setBusqueda] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState<CategoriaGasto | 'todas'>('todas')

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return gastos
      .filter(g => (!q || g.descripcion.toLowerCase().includes(q)) &&
        (categoriaFiltro === 'todas' || g.categoria === categoriaFiltro))
      .sort((a, b) => b.fecha.localeCompare(a.fecha))
  }, [gastos, busqueda, categoriaFiltro])

  const paginacion = usePaginacion(filtrados, 10)

  /* ---- Métricas ---- */
  const mesActual = hoyISO().slice(0, 7)
  const gastosMes = gastos.filter(g => fechaLocalISO(new Date(g.fecha)).slice(0, 7) === mesActual)
  const totalMes = gastosMes.reduce((s, g) => s + g.monto, 0)

  /* ---- Registrar / editar ---- */
  const [formAbierto, setFormAbierto] = useState(false)
  const [gastoEditar, setGastoEditar] = useState<Gasto | null>(null)
  const [form, setForm] = useState<FormGasto>(formVacio())
  const [errores, setErrores] = useState<Partial<Record<keyof FormGasto, string>>>({})
  const [guardando, setGuardando] = useState(false)

  function abrirNuevo() {
    setGastoEditar(null)
    setForm(formVacio())
    setErrores({})
    setFormAbierto(true)
  }

  function abrirEditar(g: Gasto) {
    setGastoEditar(g)
    setForm({ descripcion: g.descripcion, monto: String(g.monto), categoria: g.categoria, fecha: fechaLocalISO(new Date(g.fecha)) })
    setErrores({})
    setFormAbierto(true)
  }

  async function guardar() {
    const e = validar(form)
    setErrores(e)
    if (Object.keys(e).length > 0) return
    setGuardando(true)
    try {
      const datosGasto = {
        descripcion: form.descripcion.trim(),
        monto: Number(form.monto),
        categoria: form.categoria,
        fecha: aIsoMediodia(form.fecha),
      }
      if (gastoEditar) {
        await gastoServicio.actualizar(gastoEditar.id, datosGasto)
        mostrarNotificacion('Gasto actualizado', 'exito')
      } else {
        await gastoServicio.crear(datosGasto)
        mostrarNotificacion('Gasto registrado correctamente', 'exito')
      }
      setFormAbierto(false)
      await datos.recargar()
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo guardar el gasto'), 'error')
    } finally {
      setGuardando(false)
    }
  }

  /* ---- Eliminar ---- */
  const [gastoEliminar, setGastoEliminar] = useState<Gasto | null>(null)
  async function confirmarEliminar() {
    if (!gastoEliminar) return
    try {
      await gastoServicio.eliminar(gastoEliminar.id)
      mostrarNotificacion('Gasto eliminado', 'exito')
      setGastoEliminar(null)
      await datos.recargar()
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo eliminar el gasto'), 'error')
    }
  }

  return (
    <div className={estilos.pagina}>

      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Principal / Gastos</p>
          <h1>Registro de Gastos</h1>
        </div>
        <div className={estilos.accionesEncabezado}>
          <button type="button" className={estilos.botonPrimario} onClick={abrirNuevo}>
            <Icono nombre="mas" tamano={14} /> Registrar gasto
          </button>
        </div>
      </div>

      <section className={estilos.grillametrica} aria-label="Resumen de gastos">
        <article className={`${estilos.tarjeta} ${estilos.tarjetaDestacada}`}>
          <div className={`${estilos.iconoTarjeta} ${estilos.iconoVerde}`}>
            <Icono nombre="calendario" tamano={20} />
          </div>
          <span>Gastos del mes</span>
          <strong>{fmt.format(totalMes)}</strong>
          <p>{gastosMes.length} gastos registrados este mes</p>
        </article>
        <article className={`${estilos.tarjeta} ${estilos.tarjetaSimple}`}>
          <div className={`${estilos.iconoTarjeta} ${estilos.iconoTeal}`}>
            <Icono nombre="tendencia" tamano={20} />
          </div>
          <span>Total registrados</span>
          <strong>{gastos.length}</strong>
        </article>
      </section>

      <div className={estilos.toolbar}>
        <label className={estilos.campoFiltro}>
          <span>Buscar</span>
          <input type="search" value={busqueda} onChange={e => setBusqueda(e.target.value)}
            placeholder="Descripción del gasto..." />
        </label>
        <label className={estilos.campoFiltro}>
          <span>Categoría</span>
          <select value={categoriaFiltro} onChange={e => setCategoriaFiltro(e.target.value as CategoriaGasto | 'todas')}>
            <option value="todas">Todas las categorías</option>
            <option value={CategoriaGasto.Operativo}>Operativo</option>
            <option value={CategoriaGasto.Otro}>Otro</option>
          </select>
        </label>
      </div>

      <section className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={estilos.filaEncabezado}>
              <span>Fecha</span>
              <span>Descripción</span>
              <span>Categoría</span>
              <span>Monto</span>
              <span className={estilos.centro}>Acciones</span>
            </div>

            {paginacion.datosPagina.length === 0 ? (
              <p className={estilos.vacio}>No hay gastos para los filtros seleccionados.</p>
            ) : (
              paginacion.datosPagina.map(g => (
                <div key={g.id} className={estilos.filaDetalle}>
                  <span>{new Date(g.fecha).toLocaleDateString('es-EC', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  <strong>{g.descripcion}</strong>
                  <div>
                    <span className={`${estilos.badgeRol} ${g.categoria === CategoriaGasto.Operativo ? estilos.badgeAdmin : estilos.badgeVendedor}`}>
                      {g.categoria}
                    </span>
                  </div>
                  <strong>{fmt.format(g.monto)}</strong>
                  <div className={`${estilos.acciones} ${estilos.centro}`}>
                    <button type="button" className={estilos.botonAccion} title="Editar" onClick={() => abrirEditar(g)}>
                      <Icono nombre="editar" tamano={15} />
                    </button>
                    <button type="button" className={`${estilos.botonAccion} ${estilos.botonEliminar}`} title="Eliminar"
                      onClick={() => setGastoEliminar(g)}>
                      <Icono nombre="eliminar" tamano={15} />
                    </button>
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

      <Modal abierto={formAbierto} titulo={gastoEditar ? 'Editar gasto' : 'Registrar gasto'}
        onCerrar={() => setFormAbierto(false)} ancho="pequeno">
        <div className={estilos.formEditar}>
          <div className={estilos.campo}>
            <label htmlFor="gasto-descripcion">Descripción<span className={estilos.requerido}> *</span></label>
            <input id="gasto-descripcion" type="text" value={form.descripcion} placeholder="Ej: Energía eléctrica de diciembre"
              onChange={e => setForm(f => ({ ...f, descripcion: e.target.value }))} disabled={guardando} />
            {errores.descripcion && <span className={estilos.mensajeError}>{errores.descripcion}</span>}
          </div>
          <div className={estilos.campo}>
            <label htmlFor="gasto-monto">Monto (USD)<span className={estilos.requerido}> *</span></label>
            <input id="gasto-monto" type="number" min="0" step="0.01" value={form.monto} placeholder="0.00"
              onChange={e => setForm(f => ({ ...f, monto: e.target.value }))} disabled={guardando} />
            {errores.monto && <span className={estilos.mensajeError}>{errores.monto}</span>}
          </div>
          <div className={estilos.campo}>
            <label htmlFor="gasto-categoria">Categoría</label>
            <select id="gasto-categoria" value={form.categoria}
              onChange={e => setForm(f => ({ ...f, categoria: e.target.value as CategoriaGasto }))} disabled={guardando}>
              <option value={CategoriaGasto.Operativo}>Operativo</option>
              <option value={CategoriaGasto.Otro}>Otro</option>
            </select>
          </div>
          <div className={estilos.campo}>
            <label htmlFor="gasto-fecha">Fecha<span className={estilos.requerido}> *</span></label>
            <input id="gasto-fecha" type="date" value={form.fecha} max={hoyISO()}
              onChange={e => setForm(f => ({ ...f, fecha: e.target.value }))} disabled={guardando} />
            {errores.fecha && <span className={estilos.mensajeError}>{errores.fecha}</span>}
          </div>
          <div className={estilos.botonesConfirmar}>
            <button type="button" className={estilos.botonSecundario}
              onClick={() => setFormAbierto(false)} disabled={guardando}>Cancelar</button>
            <button type="button" className={estilos.botonPrimario} onClick={guardar} disabled={guardando}>
              {guardando ? 'Guardando...' : gastoEditar ? 'Guardar cambios' : 'Registrar gasto'}
            </button>
          </div>
        </div>
      </Modal>

      <Modal abierto={gastoEliminar !== null} titulo="Eliminar gasto"
        onCerrar={() => setGastoEliminar(null)} ancho="pequeno">
        <div className={estilos.formEditar}>
          <p>¿Eliminar el gasto <strong>{gastoEliminar?.descripcion}</strong>? Esta acción no se puede deshacer.</p>
          <div className={estilos.botonesConfirmar}>
            <button type="button" className={estilos.botonSecundario} onClick={() => setGastoEliminar(null)}>Cancelar</button>
            <button type="button" className={estilos.botonPrimario} onClick={confirmarEliminar}>Eliminar</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
