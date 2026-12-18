import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotificacion } from '../../../../hooks/useNotificacion'
import { RUTAS } from '../../../../constantes/rutas'
import { RolUsuario } from '../../../../constantes/roles'
import type { Usuario } from '../../../../tipos/usuario.tipos'
import * as usuarioServicio from '../../../../servicios/usuario.servicio'
import { mensajeError } from '../../../../servicios/http'
import estilos from './FormularioUsuario.module.css'

/* ------------------------------------------------------------------ */
interface CamposFormulario {
  nombre:     string
  email:      string
  contrasena: string
  confirmar:  string
  cedula:     string
  telefono:   string
  rol:        RolUsuario
}

interface Errores {
  nombre?:     string
  email?:      string
  contrasena?: string
  confirmar?:  string
  cedula?:     string
  rol?:        string
}

function validar(campos: CamposFormulario): Errores {
  const e: Errores = {}
  if (!campos.nombre.trim())   e.nombre     = 'El nombre es obligatorio.'
  if (!campos.email.trim())    e.email      = 'El correo es obligatorio.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campos.email))
                               e.email      = 'Ingresa un correo válido.'
  if (!campos.contrasena)      e.contrasena = 'La contraseña es obligatoria.'
  else if (campos.contrasena.length < 6)
                               e.contrasena = 'Mínimo 6 caracteres.'
  if (campos.confirmar !== campos.contrasena)
                               e.confirmar  = 'Las contraseñas no coinciden.'
  if (campos.cedula && !/^\d{10}$/.test(campos.cedula.trim()))
                               e.cedula     = 'La cédula debe tener 10 dígitos.'
  return e
}

/* ------------------------------------------------------------------ */
export function FormularioUsuario() {
  const navegar                 = useNavigate()
  const { mostrarNotificacion } = useNotificacion()
  const [guardando, setGuardando] = useState(false)
  const [errores, setErrores]     = useState<Errores>({})

  const [campos, setCampos] = useState<CamposFormulario>({
    nombre:     '',
    email:      '',
    contrasena: '',
    confirmar:  '',
    cedula:     '',
    telefono:   '',
    rol:        RolUsuario.Vendedor,
  })

  function actualizar<K extends keyof CamposFormulario>(campo: K, valor: CamposFormulario[K]) {
    setCampos(prev => ({ ...prev, [campo]: valor }))
    if (errores[campo as keyof Errores]) setErrores(prev => ({ ...prev, [campo]: undefined }))
  }

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const erroresNuevos = validar(campos)
    if (Object.keys(erroresNuevos).length > 0) { setErrores(erroresNuevos); return }

    setGuardando(true)
    try {
      const datos: Omit<Usuario, 'id'> & { contrasena: string } = {
        nombre:       campos.nombre.trim(),
        email:        campos.email.trim(),
        contrasena:   campos.contrasena,
        cedula:       campos.cedula.trim() || undefined,
        telefono:     campos.telefono.trim() || undefined,
        rol:          campos.rol,
        activo:       true,
        ultimoAcceso: undefined,
      }
      await usuarioServicio.crear(datos)
      mostrarNotificacion(`Usuario "${datos.nombre}" registrado`, 'exito')
      navegar(RUTAS.usuarios)
    } catch (error) {
      mostrarNotificacion(mensajeError(error, 'No se pudo registrar el usuario'), 'error')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className={estilos.pagina}>

      {/* Encabezado */}
      <div className={estilos.encabezado}>
        <div>
          <p className={estilos.eyebrow}>Usuarios / Nuevo usuario</p>
          <h1>Registrar usuario</h1>
        </div>
        <button type="button" className={estilos.botonCancelar}
          onClick={() => navegar(RUTAS.usuarios)} disabled={guardando}>
          Cancelar
        </button>
      </div>

      <form className={estilos.formulario} onSubmit={manejarEnvio} noValidate>

        {/* Datos personales */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Datos personales</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo}>
              <label htmlFor="nombre">Nombre completo <span className={estilos.requerido}>*</span></label>
              <input id="nombre" type="text" value={campos.nombre}
                onChange={e => actualizar('nombre', e.target.value)}
                placeholder="Juan Vendedor" disabled={guardando}
                aria-invalid={!!errores.nombre} />
              {errores.nombre && <span className={estilos.mensajeError} role="alert">{errores.nombre}</span>}
            </div>

            <div className={estilos.campo}>
              <label htmlFor="cedula">Cédula</label>
              <input id="cedula" type="text" maxLength={10} value={campos.cedula}
                onChange={e => actualizar('cedula', e.target.value.replace(/\D/g, ''))}
                placeholder="1001020304" disabled={guardando}
                aria-invalid={!!errores.cedula} />
              {errores.cedula && <span className={estilos.mensajeError} role="alert">{errores.cedula}</span>}
            </div>

            <div className={estilos.campo}>
              <label htmlFor="telefono">Teléfono</label>
              <input id="telefono" type="tel" value={campos.telefono}
                onChange={e => actualizar('telefono', e.target.value)}
                placeholder="0991234567" disabled={guardando} />
            </div>

            <div className={estilos.campo}>
              <label htmlFor="rol">Rol <span className={estilos.requerido}>*</span></label>
              <select id="rol" value={campos.rol}
                onChange={e => actualizar('rol', Number(e.target.value) as RolUsuario)}
                disabled={guardando}>
                <option value={RolUsuario.Vendedor}>Vendedor</option>
                <option value={RolUsuario.Administrador}>Administrador</option>
              </select>
            </div>

          </div>
        </section>

        {/* Acceso */}
        <section className={estilos.seccion}>
          <h2 className={estilos.tituloSeccion}>Acceso al sistema</h2>
          <div className={estilos.grilla2}>

            <div className={estilos.campo}>
              <label htmlFor="email">Correo electrónico <span className={estilos.requerido}>*</span></label>
              <input id="email" type="email" value={campos.email}
                onChange={e => actualizar('email', e.target.value)}
                placeholder="usuario@agromarket.com" disabled={guardando}
                aria-invalid={!!errores.email} autoComplete="email" />
              {errores.email && <span className={estilos.mensajeError} role="alert">{errores.email}</span>}
            </div>

            {/* Columna vacía para alinear el grid */}
            <div />

            <div className={estilos.campo}>
              <label htmlFor="contrasena">Contraseña <span className={estilos.requerido}>*</span></label>
              <input id="contrasena" type="password" value={campos.contrasena}
                onChange={e => actualizar('contrasena', e.target.value)}
                placeholder="Mínimo 6 caracteres" disabled={guardando}
                aria-invalid={!!errores.contrasena} autoComplete="new-password" />
              {errores.contrasena && <span className={estilos.mensajeError} role="alert">{errores.contrasena}</span>}
            </div>

            <div className={estilos.campo}>
              <label htmlFor="confirmar">Confirmar contraseña <span className={estilos.requerido}>*</span></label>
              <input id="confirmar" type="password" value={campos.confirmar}
                onChange={e => actualizar('confirmar', e.target.value)}
                placeholder="Repite la contraseña" disabled={guardando}
                aria-invalid={!!errores.confirmar} autoComplete="new-password" />
              {errores.confirmar && <span className={estilos.mensajeError} role="alert">{errores.confirmar}</span>}
            </div>

          </div>
        </section>

        {/* Acciones */}
        <div className={estilos.acciones}>
          <button type="button" className={estilos.botonSecundario}
            onClick={() => navegar(RUTAS.usuarios)} disabled={guardando}>
            Cancelar
          </button>
          <button type="submit" className={estilos.botonGuardar} disabled={guardando}>
            {guardando ? 'Registrando...' : 'Registrar usuario'}
          </button>
        </div>

      </form>
    </div>
  )
}
