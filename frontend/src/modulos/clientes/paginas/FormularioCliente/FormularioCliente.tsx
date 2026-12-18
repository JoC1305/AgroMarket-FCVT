import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { RUTAS } from '../../../../constantes/rutas'
import * as clienteServicio from '../../../../servicios/cliente.servicio'
import { mensajeError } from '../../../../servicios/http'
import estilos from './FormularioCliente.module.css'

/* ------------------------------------------------------------------ */
/*  CU-09 Gestionar clientes / CU-08 (vendedor) Registrar cliente      */
/* ------------------------------------------------------------------ */
interface CamposFormulario {
  cedula:   string
  nombre:   string
  telefono: string
  correo:   string
}

type Errores = Partial<Record<keyof CamposFormulario, string>>

function validar(campos: CamposFormulario): Errores {
  const e: Errores = {}
  if (!campos.cedula.trim())                       e.cedula   = 'La cédula es obligatoria.'
  else if (!/^\d{10}$/.test(campos.cedula.trim())) e.cedula   = 'Debe tener exactamente 10 dígitos.'
  if (!campos.nombre.trim())                       e.nombre   = 'El nombre es obligatorio.'
  if (campos.telefono && !/^\d{10}$/.test(campos.telefono.trim()))
                                                   e.telefono = 'Debe tener 10 dígitos.'
  if (campos.correo && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.correo))
                                                   e.correo   = 'Ingresa un correo válido.'
  return e
}

export function FormularioCliente() {
  const { id } = useParams<{ id: string }>()
  const modoEdicion = !!id
  const navegar                 = useNavigate()
  const { mostrarNotificacion } = useNotificacion()
  const [guardando, setGuardando] = useState(false)
  const [cargando, setCargando]   = useState(modoEdicion)
  const [errores, setErrores]     = useState<Errores>({})
  const [campos, setCampos] = useState<CamposFormulario>({ cedula: '', nombre: '', telefono: '', correo: '' })

  // En modo edición se cargan los datos actuales del cliente
  useEffect(() => {
    if (!id) return
    clienteServicio.obtenerPorId(id)
      .then(c => setCampos({ cedula: c.cedula, nombre: c.nombre, telefono: c.telefono, correo: c.correo }))
      .catch(error => {
        mostrarNotificacion(mensajeError(error, 'No se pudo cargar el cliente'), 'error')
        navegar(RUTAS.clientes)
      })
      .finally(() => setCargando(false))
  }, [id, navegar, mostrarNotificacion])

  function actualizar<K extends keyof CamposFormulario>(campo: K, valor: string) {
    setCampos(prev => ({ ...prev, [campo]: valor }))
    if (errores[campo]) setErrores(prev => ({ ...prev, [campo]: undefined }))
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
      const datos = {
        cedula:   campos.cedula.trim(),
        nombre:   campos.nombre.trim(),
        telefono: campos.telefono.trim(),
        correo:   campos.correo.trim(),
      }
      if (modoEdicion && id) {
        await clienteServicio.actualizar(id, datos)
        mostrarNotificacion(`"${datos.nombre}" actualizado correctamente`, 'exito')
      } else {
        await clienteServicio.crear(datos)
        mostrarNotificacion(`"${datos.nombre}" registrado correctamente`, 'exito')
      }
      navegar(RUTAS.clientes)
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo guardar el cliente'), 'error')
    } finally {
      setGuardando(false)
    }
  }

  const deshabilitado = guardando || cargando

  return (
    <div className={estilos.pagina}>

      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Clientes / {modoEdicion ? 'Editar cliente' : 'Nuevo cliente'}</p>
          <h1>{modoEdicion ? 'Editar cliente' : 'Registrar cliente'}</h1>
        </div>
        <button type="button" className={estilos.botonCancelar}
          onClick={() => navegar(RUTAS.clientes)} disabled={guardando}>
          Cancelar
        </button>
      </div>

      <form className={estilos.formulario} onSubmit={manejarEnvio} noValidate>

        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Identificación</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo} data-error={errores.cedula ? true : undefined}>
              <label htmlFor="cedula">
                Cédula <span className={estilos.requerido}>*</span>
              </label>
              <input id="cedula" type="text" inputMode="numeric" maxLength={10} value={campos.cedula}
                onChange={e => actualizar('cedula', e.target.value)}
                placeholder="1312345678" disabled={deshabilitado}
                aria-invalid={!!errores.cedula} />
              {errores.cedula && <span className={estilos.mensajeError} role="alert">{errores.cedula}</span>}
            </div>

            <div className={estilos.campo} data-error={errores.nombre ? true : undefined}>
              <label htmlFor="nombre">
                Nombre completo <span className={estilos.requerido}>*</span>
              </label>
              <input id="nombre" type="text" value={campos.nombre}
                onChange={e => actualizar('nombre', e.target.value)}
                placeholder="María López" disabled={deshabilitado}
                aria-invalid={!!errores.nombre} />
              {errores.nombre && <span className={estilos.mensajeError} role="alert">{errores.nombre}</span>}
            </div>

          </div>
        </section>

        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Contacto</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo} data-error={errores.telefono ? true : undefined}>
              <label htmlFor="telefono">Teléfono</label>
              <input id="telefono" type="tel" inputMode="numeric" maxLength={10} value={campos.telefono}
                onChange={e => actualizar('telefono', e.target.value)}
                placeholder="0991234567" disabled={deshabilitado}
                aria-invalid={!!errores.telefono} />
              {errores.telefono && <span className={estilos.mensajeError} role="alert">{errores.telefono}</span>}
            </div>

            <div className={estilos.campo} data-error={errores.correo ? true : undefined}>
              <label htmlFor="correo">Correo electrónico</label>
              <input id="correo" type="email" value={campos.correo}
                onChange={e => actualizar('correo', e.target.value)}
                placeholder="cliente@correo.com" disabled={deshabilitado}
                aria-invalid={!!errores.correo} />
              {errores.correo && <span className={estilos.mensajeError} role="alert">{errores.correo}</span>}
            </div>

          </div>
        </section>

        <div className={estilos.acciones}>
          <button type="button" className={estilos.botonSecundario}
            onClick={() => navegar(RUTAS.clientes)} disabled={guardando}>
            Cancelar
          </button>
          <button type="submit" className={estilos.botonGuardar} disabled={deshabilitado}>
            {guardando ? 'Guardando...' : modoEdicion ? 'Guardar cambios' : 'Registrar cliente'}
          </button>
        </div>

      </form>
    </div>
  )
}
