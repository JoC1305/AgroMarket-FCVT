import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { RUTAS } from '../../../../constantes/rutas'
import type { Proveedor } from '../../../../tipos/proveedor.tipos'
import * as proveedorServicio from '../../../../servicios/proveedor.servicio'
import { mensajeError } from '../../../../servicios/http'
import estilos from './FormularioProveedor.module.css'

/* ------------------------------------------------------------------ */
interface CamposFormulario {
  ruc:         string
  nombre:      string
  telefono:    string
  correo:      string
  suministros: string  // texto libre separado por comas
}

interface Errores {
  ruc?:         string
  nombre?:      string
  correo?:      string
  suministros?: string
}

function validar(campos: CamposFormulario): Errores {
  const e: Errores = {}
  if (!campos.ruc.trim())    e.ruc    = 'El RUC / cédula es obligatorio.'
  if (!campos.nombre.trim()) e.nombre = 'El nombre es obligatorio.'
  if (campos.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.correo))
                             e.correo = 'Ingresa un correo válido.'
  if (!campos.suministros.trim())
                             e.suministros = 'Indica al menos un suministro.'
  return e
}

/* ------------------------------------------------------------------ */
export function FormularioProveedor() {
  const navegar                 = useNavigate()
  const { mostrarNotificacion } = useNotificacion()
  const [guardando, setGuardando] = useState(false)
  const [errores, setErrores]     = useState<Errores>({})

  const [campos, setCampos] = useState<CamposFormulario>({
    ruc:         '',
    nombre:      '',
    telefono:    '',
    correo:      '',
    suministros: '',
  })

  function actualizar<K extends keyof CamposFormulario>(campo: K, valor: string) {
    setCampos(prev => ({ ...prev, [campo]: valor }))
    if (errores[campo as keyof Errores]) setErrores(prev => ({ ...prev, [campo]: undefined }))
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const erroresNuevos = validar(campos)
    if (Object.keys(erroresNuevos).length > 0) {
      setErrores(erroresNuevos)
      return
    }
    setGuardando(true)
    try {
      const datos: Omit<Proveedor, 'id'> = {
        ruc:         campos.ruc.trim(),
        nombre:      campos.nombre.trim(),
        telefono:    campos.telefono.trim(),
        correo:      campos.correo.trim(),
        suministros: campos.suministros.split(',').map(s => s.trim()).filter(Boolean),
        activo:      true,
      }
      await proveedorServicio.crear(datos)
      mostrarNotificacion(`"${datos.nombre}" registrado correctamente`, 'exito')
      navegar(RUTAS.proveedores)
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo registrar el proveedor'), 'error')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className={estilos.pagina}>

      {/* Encabezado */}
      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Proveedores / Nuevo proveedor</p>
          <h1>Registrar proveedor</h1>
        </div>
        <button type="button" className={estilos.botonCancelar}
          onClick={() => navegar(RUTAS.proveedores)} disabled={guardando}>
          Cancelar
        </button>
      </div>

      <form className={estilos.formulario} onSubmit={manejarEnvio} noValidate>

        {/* Identificación */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Identificación</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo} data-error={errores.ruc ? true : undefined}>
              <label htmlFor="ruc">
                RUC / Cédula <span className={estilos.requerido}>*</span>
              </label>
              <input id="ruc" type="text" value={campos.ruc}
                onChange={e => actualizar('ruc', e.target.value)}
                placeholder="1792456789001" disabled={guardando}
                aria-invalid={!!errores.ruc} />
              {errores.ruc && <span className={estilos.mensajeError} role="alert">{errores.ruc}</span>}
            </div>

            <div className={estilos.campo} data-error={errores.nombre ? true : undefined}>
              <label htmlFor="nombre">
                Nombre / Razón social <span className={estilos.requerido}>*</span>
              </label>
              <input id="nombre" type="text" value={campos.nombre}
                onChange={e => actualizar('nombre', e.target.value)}
                placeholder="AgroInsumos S.A." disabled={guardando}
                aria-invalid={!!errores.nombre} />
              {errores.nombre && <span className={estilos.mensajeError} role="alert">{errores.nombre}</span>}
            </div>

          </div>
        </section>

        {/* Contacto */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Contacto</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo}>
              <label htmlFor="telefono">Teléfono</label>
              <input id="telefono" type="tel" value={campos.telefono}
                onChange={e => actualizar('telefono', e.target.value)}
                placeholder="022345678" disabled={guardando} />
            </div>

            <div className={estilos.campo} data-error={errores.correo ? true : undefined}>
              <label htmlFor="correo">Correo electrónico</label>
              <input id="correo" type="email" value={campos.correo}
                onChange={e => actualizar('correo', e.target.value)}
                placeholder="ventas@proveedor.com" disabled={guardando}
                aria-invalid={!!errores.correo} />
              {errores.correo && <span className={estilos.mensajeError} role="alert">{errores.correo}</span>}
            </div>

          </div>
        </section>

        {/* Suministros */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Suministros</h2>
          <div className={estilos.campo} data-error={errores.suministros ? true : undefined}>
            <label htmlFor="suministros">
              Categorías que suministra <span className={estilos.requerido}>*</span>
            </label>
            <input id="suministros" type="text" value={campos.suministros}
              onChange={e => actualizar('suministros', e.target.value)}
              placeholder="Fertilizantes, Semillas, Herramientas"
              disabled={guardando}
              aria-invalid={!!errores.suministros} />
            <span className={estilos.ayuda}>Separa las categorías con comas.</span>
            {errores.suministros && (
              <span className={estilos.mensajeError} role="alert">{errores.suministros}</span>
            )}
          </div>
        </section>

        {/* Acciones */}
        <div className={estilos.acciones}>
          <button type="button" className={estilos.botonSecundario}
            onClick={() => navegar(RUTAS.proveedores)} disabled={guardando}>
            Cancelar
          </button>
          <button type="submit" className={estilos.botonGuardar} disabled={guardando}>
            {guardando ? 'Registrando...' : 'Registrar proveedor'}
          </button>
        </div>

      </form>
    </div>
  )
}
