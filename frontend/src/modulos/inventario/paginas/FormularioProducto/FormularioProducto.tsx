import { useState, useEffect, useRef, useMemo, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../../../hooks/useAuth'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { RolUsuario } from '../../../../constantes/roles'
import { RUTAS } from '../../../../constantes/rutas'
import * as productoServicio from '../../../../servicios/producto.servicio'
import * as categoriaServicio from '../../../../servicios/categoria.servicio'
import type { Categoria } from '../../../../tipos/categoria.tipos'
import type { Producto } from '../../../../tipos/producto.tipos'
import type { Compra, DetalleCompra } from '../../../../tipos/compra.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import { mensajeError } from '../../../../servicios/http'
import { EscanerCodigo } from '../../../../componentes/comunes/EscanerCodigo/EscanerCodigo'
import estilos from './FormularioProducto.module.css'

/* ------------------------------------------------------------------ */
/*  Sugerencias a partir de las compras registradas en la API          */
/* ------------------------------------------------------------------ */
// Extraer todos los detalles únicos de compras (por nombreProducto)
// para poder buscar en ellos al escribir nombre o código de barras
interface SugerenciaCompra {
  detalleId: string
  compraId: string
  nombreProducto: string
  codigoBarras: string
  precioCompra: number
  cantidadComprada: number
  productoId: string | null
}

function obtenerSugerencias(todasLasCompras: Compra[]): SugerenciaCompra[] {
  const vistas = new Set<string>()
  const resultado: SugerenciaCompra[] = []
  for (const compra of todasLasCompras) {
    for (const d of compra.detalles as unknown as DetalleCompra[]) {
      // Clave de deduplicación: nombre + código
      const clave = `${d.nombreProducto.toLowerCase()}|${d.codigoBarras}`
      if (vistas.has(clave)) continue
      vistas.add(clave)
      resultado.push({
        detalleId:        d.id,
        compraId:         compra.id,
        nombreProducto:   d.nombreProducto,
        codigoBarras:     d.codigoBarras ?? '',
        precioCompra:     d.precioCompra,
        cantidadComprada: d.cantidad,
        productoId:       d.productoId,
      })
    }
  }
  return resultado
}

/* ------------------------------------------------------------------ */
/*  Tipos del formulario                                               */
/* ------------------------------------------------------------------ */
interface CamposFormulario {
  codigoBarras: string
  nombre:       string
  descripcion:  string
  precioCompra: string
  precioVenta:  string
  stock:        string
  stockMinimo:  string
  idCategoria:  string
  activo:       boolean
}

interface ErroresFormulario {
  codigoBarras?: string
  nombre?:       string
  descripcion?:  string
  precioCompra?: string
  precioVenta?:  string
  stock?:        string
  stockMinimo?:  string
  idCategoria?:  string
}

const DESCRIPCION_MAX = 300

/* ------------------------------------------------------------------ */
/*  Validaciones                                                       */
/* ------------------------------------------------------------------ */
async function validar(
  campos: CamposFormulario,
  categorias: Categoria[],
  modoEdicion: boolean,
  idEdicion?: string
): Promise<ErroresFormulario> {
  const errores: ErroresFormulario = {}

  // Código de barras — OPCIONAL
  const codigoLimpio = campos.codigoBarras.trim()
  if (codigoLimpio) {
    // Si se ingresó, validar formato EAN-13
    if (!/^\d+$/.test(codigoLimpio)) {
      errores.codigoBarras = 'Solo se permiten números.'
    } else if (codigoLimpio.length !== 13) {
      errores.codigoBarras = 'Debe tener exactamente 13 dígitos (EAN-13).'
    } else {
      const existente = await productoServicio.obtenerPorCodigoBarras(codigoLimpio)
      if (existente && (!modoEdicion || existente.id !== idEdicion)) {
        errores.codigoBarras = 'Ya existe un producto con este código de barras.'
      }
    }
  }
  // Si está vacío: válido (producto sin código de barras)

  // Nombre
  if (!campos.nombre.trim()) {
    errores.nombre = 'El nombre es obligatorio.'
  }

  // Descripción (opcional, solo longitud)
  if (campos.descripcion.length > DESCRIPCION_MAX) {
    errores.descripcion = `Máximo ${DESCRIPCION_MAX} caracteres.`
  }

  // Precio de compra
  const precioCompra = parseFloat(campos.precioCompra)
  if (!campos.precioCompra || isNaN(precioCompra) || precioCompra <= 0) {
    errores.precioCompra = 'Debe ser mayor que 0.'
  }

  // Precio de venta
  const precioVenta = parseFloat(campos.precioVenta)
  if (!campos.precioVenta || isNaN(precioVenta) || precioVenta <= 0) {
    errores.precioVenta = 'Debe ser mayor que 0.'
  } else if (!errores.precioCompra && precioVenta <= precioCompra) {
    errores.precioVenta = 'Debe ser mayor que el precio de compra.'
  }

  // Stock
  const stock = parseInt(campos.stock, 10)
  if (campos.stock === '' || isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
    errores.stock = 'Debe ser un número entero ≥ 0.'
  }

  // Stock mínimo
  const stockMinimo = parseInt(campos.stockMinimo, 10)
  if (campos.stockMinimo === '' || isNaN(stockMinimo) || stockMinimo < 1 || !Number.isInteger(stockMinimo)) {
    errores.stockMinimo = 'Debe ser un número entero ≥ 1.'
  }

  // Categoría
  if (!campos.idCategoria) {
    errores.idCategoria = 'Selecciona una categoría.'
  } else {
    const existe = categorias.some(c => c.id === campos.idCategoria)
    if (!existe) errores.idCategoria = 'La categoría seleccionada no es válida.'
  }

  return errores
}

/* ------------------------------------------------------------------ */
/*  Página                                                             */
/* ------------------------------------------------------------------ */
export function FormularioProducto() {
  const { compras } = useColecciones(['compras'])
  const sugerenciasCompras = useMemo(() => obtenerSugerencias(compras), [compras])
  const { id } = useParams<{ id: string }>()
  const modoEdicion = !!id
  const navegar = useNavigate()
  const { usuario } = useAuth()
  const { mostrarNotificacion } = useNotificacion()
  const esAdmin = usuario?.rol === RolUsuario.Administrador

  const [categorias, setCategorias]   = useState<Categoria[]>([])
  const [cargando, setCargando]       = useState(modoEdicion)
  const [guardando, setGuardando]     = useState(false)
  const [errores, setErrores]         = useState<ErroresFormulario>({})
  const [escanerAbierto, setEscanerAbierto] = useState(false)

  // Estado para sugerencias desde compras — solo por nombre
  const [sugerenciasNombre, setSugerenciasNombre] = useState<SugerenciaCompra[]>([])
  const [mostrarDropNombre, setMostrarDropNombre] = useState(false)
  const refDropNombre = useRef<HTMLDivElement>(null)

  const [campos, setCampos] = useState<CamposFormulario>({
    codigoBarras: '',
    nombre:       '',
    descripcion:  '',
    precioCompra: '',
    precioVenta:  '',
    stock:        '',
    stockMinimo:  '',
    idCategoria:  '',
    activo:       true,
  })

  // Cargar categorías y, si es edición, el producto existente
  useEffect(() => {
    async function cargar() {
      try {
        const cats = await categoriaServicio.obtenerTodas()
        setCategorias(cats)

        if (modoEdicion && id) {
          const producto = await productoServicio.obtenerPorId(id)
          setCampos({
            codigoBarras: producto.codigoBarras ?? '',
            nombre:       producto.nombre,
            descripcion:  producto.descripcion,
            precioCompra: String(producto.precioCompra),
            precioVenta:  String(producto.precioVenta),
            stock:        String(producto.stock),
            stockMinimo:  String(producto.stockMinimo),
            idCategoria:  producto.idCategoria,
            activo:       producto.activo,
          })
        }
      } catch {
        mostrarNotificacion('Error al cargar los datos del formulario', 'error')
      } finally {
        setCargando(false)
      }
    }
    cargar()
  }, [id, modoEdicion, mostrarNotificacion])

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    function manejarClickFuera(e: MouseEvent) {
      if (refDropNombre.current && !refDropNombre.current.contains(e.target as Node)) {
        setMostrarDropNombre(false)
      }
    }
    document.addEventListener('mousedown', manejarClickFuera)
    return () => document.removeEventListener('mousedown', manejarClickFuera)
  }, [])

  // Búsqueda en tiempo real por nombre
  useEffect(() => {
    if (modoEdicion) return
    const q = campos.nombre.trim().toLowerCase()
    if (q.length < 2) { setSugerenciasNombre([]); setMostrarDropNombre(false); return }
    const matches = sugerenciasCompras.filter(s =>
      s.nombreProducto.toLowerCase().includes(q)
    ).slice(0, 6)
    setSugerenciasNombre(matches)
    setMostrarDropNombre(matches.length > 0)
  }, [campos.nombre, modoEdicion, sugerenciasCompras])

  // Autocompletar campos desde una sugerencia de compra
  function autocompletarDesdeCompra(sug: SugerenciaCompra) {
    setCampos(prev => ({
      ...prev,
      nombre:       sug.nombreProducto,
      precioCompra: String(sug.precioCompra),
      stock:        String(sug.cantidadComprada),
    }))
    setErrores({})
    setSugerenciasNombre([])
    setMostrarDropNombre(false)
    mostrarNotificacion(
      `Datos importados de la compra — completa el precio de venta, descripción y categoría`,
      'exito'
    )
  }

  function actualizar<K extends keyof CamposFormulario>(campo: K, valor: CamposFormulario[K]) {
    setCampos(prev => ({ ...prev, [campo]: valor }))
    // Limpiar el error del campo al empezar a escribir
    if (errores[campo as keyof ErroresFormulario]) {
      setErrores(prev => ({ ...prev, [campo]: undefined }))
    }
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setGuardando(true)

    const erroresNuevos = await validar(campos, categorias, modoEdicion, id)
    if (Object.keys(erroresNuevos).length > 0) {
      setErrores(erroresNuevos)
      setGuardando(false)
      // Scroll al primer error
      const primerError = document.querySelector('[data-error]')
      primerError?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    try {
      const datos: Omit<Producto, 'id' | 'fechaCreacion'> = {
        codigoBarras: campos.codigoBarras.trim() || undefined,
        nombre:       campos.nombre.trim(),
        descripcion:  campos.descripcion.trim(),
        precioCompra: parseFloat(campos.precioCompra),
        precioVenta:  parseFloat(campos.precioVenta),
        stock:        parseInt(campos.stock, 10),
        stockMinimo:  parseInt(campos.stockMinimo, 10),
        idCategoria:  campos.idCategoria,
        activo:       campos.activo,
      }

      if (modoEdicion && id) {
        await productoServicio.actualizar(id, datos)
        mostrarNotificacion(`"${datos.nombre}" actualizado correctamente`, 'exito')
      } else {
        await productoServicio.crear(datos)
        mostrarNotificacion(`"${datos.nombre}" registrado correctamente`, 'exito')
      }

      navegar(RUTAS.inventario)
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'Ocurrió un error al guardar el producto'), 'error')
    } finally {
      setGuardando(false)
    }
  }

  if (cargando) {
    return (
      <div className={estilos.pagina}>
        <p className={estilos.cargandoTexto}>Cargando producto...</p>
      </div>
    )
  }

  return (
    <div className={estilos.pagina}>

      {/* Encabezado */}
      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>
            Inventario / {modoEdicion ? 'Editar producto' : 'Nuevo producto'}
          </p>
          <h1>{modoEdicion ? 'Editar producto' : 'Registrar nuevo producto'}</h1>
        </div>
        <button
          type="button"
          className={estilos.botonCancelar}
          onClick={() => navegar(RUTAS.inventario)}
          disabled={guardando}
        >
          Cancelar
        </button>
      </div>

      <form className={estilos.formulario} onSubmit={manejarEnvio} noValidate>

        {/* ---- Sección: Identificación ---- */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Identificación</h2>
          <div className={estilos.grilla2}>

            {/* ---- Código de barras ---- */}
            <div
              className={estilos.campo}
              data-error={errores.codigoBarras ? true : undefined}
            >
              <label htmlFor="codigoBarras">
                Código de barras (EAN-13) <span className={estilos.opcional}>(opcional)</span>
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="codigoBarras"
                  type="text"
                  inputMode="numeric"
                  maxLength={13}
                  value={campos.codigoBarras}
                  onChange={e => actualizar('codigoBarras', e.target.value.replace(/\D/g, ''))}
                  placeholder="1234567890123"
                  aria-invalid={!!errores.codigoBarras}
                  aria-describedby={errores.codigoBarras ? 'err-codigoBarras' : undefined}
                  disabled={guardando}
                  autoComplete="off"
                  style={{ flex: 1 }}
                />
                <button type="button" className={estilos.botonSecundario} onClick={() => setEscanerAbierto(true)}
                  disabled={guardando} title="Leer el código con la cámara">
                  Escanear
                </button>
              </div>
              <span className={estilos.ayuda}>
                {campos.codigoBarras
                  ? `${campos.codigoBarras.length}/13 dígitos`
                  : 'Dejar vacío si el producto no tiene código de barras'}
              </span>
              {errores.codigoBarras && (
                <span id="err-codigoBarras" className={estilos.error} role="alert">{errores.codigoBarras}</span>
              )}
            </div>
            <EscanerCodigo
              abierto={escanerAbierto}
              onCerrar={() => setEscanerAbierto(false)}
              validar={codigo => /^\d{13}$/.test(codigo)}
              mensajeInvalido="Se leyó un código que no es EAN-13 (13 números). Intente con otro código."
              onDetectado={codigo => {
                actualizar('codigoBarras', codigo)
                setEscanerAbierto(false)
                mostrarNotificacion(`Código leído: ${codigo}`, 'exito')
              }}
            />

            {/* ---- Nombre ---- */}
            <div
              className={estilos.campo}
              data-error={errores.nombre ? true : undefined}
              ref={refDropNombre}
            >
              <label htmlFor="nombre">
                Nombre <span className={estilos.requerido}>*</span>
              </label>
              <input
                id="nombre"
                type="text"
                value={campos.nombre}
                onChange={e => actualizar('nombre', e.target.value)}
                placeholder="Ej: Urea 46% saco 50kg"
                aria-invalid={!!errores.nombre}
                aria-describedby={errores.nombre ? 'err-nombre' : undefined}
                disabled={guardando}
                autoComplete="off"
              />
              {errores.nombre && (
                <span id="err-nombre" className={estilos.error} role="alert">{errores.nombre}</span>
              )}

              {/* Dropdown sugerencias por nombre */}
              {mostrarDropNombre && sugerenciasNombre.length > 0 && (
                <ul className={estilos.dropdownSugerencias} role="listbox" aria-label="Sugerencias de compras">
                  <li className={estilos.dropdownEncabezado}>
                    Productos encontrados en compras — click para autocompletar
                  </li>
                  {sugerenciasNombre.map(s => (
                    <li key={s.detalleId} role="option">
                      <button
                        type="button"
                        className={estilos.itemSugerencia}
                        onClick={() => autocompletarDesdeCompra(s)}
                      >
                        <span className={estilos.sugNombre}>{s.nombreProducto}</span>
                        <span className={estilos.sugDetalle}>
                          Precio compra: ${s.precioCompra.toFixed(2)} · Cantidad: {s.cantidadComprada}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

          </div>

          <div className={estilos.campo} data-error={errores.descripcion ? true : undefined}>
            <label htmlFor="descripcion">
              Descripción <span className={estilos.opcional}>(opcional)</span>
            </label>
            <textarea
              id="descripcion"
              rows={3}
              maxLength={DESCRIPCION_MAX}
              value={campos.descripcion}
              onChange={e => actualizar('descripcion', e.target.value)}
              placeholder="Descripción breve del producto..."
              aria-invalid={!!errores.descripcion}
              aria-describedby={errores.descripcion ? 'err-descripcion' : undefined}
              disabled={guardando}
            />
            <span className={estilos.ayuda}>{campos.descripcion.length}/{DESCRIPCION_MAX} caracteres</span>
            {errores.descripcion && (
              <span id="err-descripcion" className={estilos.error} role="alert">{errores.descripcion}</span>
            )}
          </div>

          <div className={estilos.campo} data-error={errores.idCategoria ? true : undefined}>
            <label htmlFor="idCategoria">
              Categoría <span className={estilos.requerido}>*</span>
            </label>
            <select
              id="idCategoria"
              value={campos.idCategoria}
              onChange={e => actualizar('idCategoria', e.target.value)}
              aria-invalid={!!errores.idCategoria}
              aria-describedby={errores.idCategoria ? 'err-idCategoria' : undefined}
              disabled={guardando}
            >
              <option value="">Selecciona una categoría</option>
              {categorias.map(c => (
                <option key={c.id} value={c.id}>{c.nombre}</option>
              ))}
            </select>
            {errores.idCategoria && (
              <span id="err-idCategoria" className={estilos.error} role="alert">{errores.idCategoria}</span>
            )}
          </div>
        </section>

        {/* ---- Sección: Precios ---- */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Precios</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo} data-error={errores.precioCompra ? true : undefined}>
              <label htmlFor="precioCompra">
                Precio de compra (USD) <span className={estilos.requerido}>*</span>
              </label>
              <div className={estilos.inputConPrefijo}>
                <span>$</span>
                <input
                  id="precioCompra"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={campos.precioCompra}
                  onChange={e => actualizar('precioCompra', e.target.value)}
                  placeholder="0.00"
                  aria-invalid={!!errores.precioCompra}
                  aria-describedby={errores.precioCompra ? 'err-precioCompra' : undefined}
                  disabled={guardando}
                />
              </div>
              {errores.precioCompra && (
                <span id="err-precioCompra" className={estilos.error} role="alert">{errores.precioCompra}</span>
              )}
            </div>

            <div className={estilos.campo} data-error={errores.precioVenta ? true : undefined}>
              <label htmlFor="precioVenta">
                Precio de venta (USD) <span className={estilos.requerido}>*</span>
              </label>
              <div className={estilos.inputConPrefijo}>
                <span>$</span>
                <input
                  id="precioVenta"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={campos.precioVenta}
                  onChange={e => actualizar('precioVenta', e.target.value)}
                  placeholder="0.00"
                  aria-invalid={!!errores.precioVenta}
                  aria-describedby={errores.precioVenta ? 'err-precioVenta' : undefined}
                  disabled={guardando}
                />
              </div>
              {errores.precioVenta && (
                <span id="err-precioVenta" className={estilos.error} role="alert">{errores.precioVenta}</span>
              )}
            </div>

          </div>

          {/* Ganancia calculada en tiempo real */}
          {campos.precioCompra && campos.precioVenta && (
            (() => {
              const ganancia = parseFloat(campos.precioVenta) - parseFloat(campos.precioCompra)
              return (
                <div className={`${estilos.gananciaPreview} ${ganancia > 0 ? estilos.gananciaPositiva : estilos.gananciaNegativa}`}>
                  <span>Ganancia estimada por unidad:</span>
                  <strong>{isNaN(ganancia) ? '—' : `$${ganancia.toFixed(2)}`}</strong>
                </div>
              )
            })()
          )}
        </section>

        {/* ---- Sección: Stock ---- */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Stock</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo} data-error={errores.stock ? true : undefined}>
              <label htmlFor="stock">
                Stock actual <span className={estilos.requerido}>*</span>
              </label>
              <input
                id="stock"
                type="number"
                min="0"
                step="1"
                value={campos.stock}
                onChange={e => actualizar('stock', e.target.value)}
                placeholder="0"
                aria-invalid={!!errores.stock}
                aria-describedby={errores.stock ? 'err-stock' : undefined}
                disabled={guardando}
              />
              {errores.stock && (
                <span id="err-stock" className={estilos.error} role="alert">{errores.stock}</span>
              )}
            </div>

            <div className={estilos.campo} data-error={errores.stockMinimo ? true : undefined}>
              <label htmlFor="stockMinimo">
                Stock mínimo <span className={estilos.requerido}>*</span>
              </label>
              <input
                id="stockMinimo"
                type="number"
                min="1"
                step="1"
                value={campos.stockMinimo}
                onChange={e => actualizar('stockMinimo', e.target.value)}
                placeholder="1"
                aria-invalid={!!errores.stockMinimo}
                aria-describedby={errores.stockMinimo ? 'err-stockMinimo' : undefined}
                disabled={guardando}
              />
              <span className={estilos.ayuda}>Cantidad mínima antes de generar alerta de stock bajo</span>
              {errores.stockMinimo && (
                <span id="err-stockMinimo" className={estilos.error} role="alert">{errores.stockMinimo}</span>
              )}
            </div>

          </div>
        </section>

        {/* ---- Sección: Estado (solo Admin) ---- */}
        {esAdmin && (
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Estado del producto</h2>
          <label className={estilos.campoToggle}>
            <input
              type="checkbox"
              role="switch"
              checked={campos.activo}
              onChange={e => actualizar('activo', e.target.checked)}
              disabled={guardando}
            />
            <span className={estilos.toggleLabel}>
              {campos.activo ? 'Producto activo — visible en el sistema' : 'Producto inactivo — no aparece en ventas ni inventario'}
            </span>
          </label>
        </section>
        )}

        {/* ---- Acciones ---- */}
        <div className={estilos.acciones}>
          <button
            type="button"
            className={estilos.botonSecundario}
            onClick={() => navegar(RUTAS.inventario)}
            disabled={guardando}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className={estilos.botonGuardar}
            disabled={guardando}
          >
            {guardando
              ? (modoEdicion ? 'Guardando cambios...' : 'Registrando...')
              : (modoEdicion ? 'Guardar cambios' : 'Registrar producto')
            }
          </button>
        </div>

      </form>
    </div>
  )
}
