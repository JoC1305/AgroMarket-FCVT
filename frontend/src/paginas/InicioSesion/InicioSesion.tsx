import { type FormEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { useNotificacion } from '../../hooks/useNotificacion'
import * as usuarioServicio from '../../servicios/usuario.servicio'
import { mensajeError } from '../../servicios/http'
import { RUTAS } from '../../constantes/rutas'
import logoUrl from '@/assets/logo.png'
import estilos from './InicioSesion.module.css'

export function InicioSesion() {
  const { iniciarSesion } = useAuth()
  const { mostrarNotificacion } = useNotificacion()
  const navegar = useNavigate()
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  async function manejarEnvio(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')
    setCargando(true)

    const datos = new FormData(e.currentTarget)
    const email = String(datos.get('email') ?? '').trim()
    const contrasena = String(datos.get('contrasena') ?? '')

    try {
      const sesion = await usuarioServicio.iniciarSesion({ email, contrasena })
      iniciarSesion(sesion)
      mostrarNotificacion(`Bienvenido, ${sesion.nombre}`, 'exito')
      navegar(RUTAS.inicio, { replace: true })
    } catch (err) {
      setError(mensajeError(err, 'Correo o contraseña incorrectos'))
    } finally {
      setCargando(false)
    }
  }

  return (
    <main className={estilos.pagina}>
      <section className={estilos.panel} aria-label="Iniciar sesión">

        <div className={estilos.marca}>
          <img src={logoUrl} alt="AgroMarket FCVT" className={estilos.logo} />
          <div>
            <p className={estilos.eyebrow}>AgroMarket FCVT</p>
            <h1 className={estilos.titulo}>Iniciar sesión</h1>
          </div>
        </div>

        <form className={estilos.formulario} onSubmit={manejarEnvio} noValidate>
          <label className={estilos.campo}>
            Correo electrónico
            <input
              name="email"
              type="email"
              placeholder="correo@ejemplo.com"
              autoComplete="email"
              required
              disabled={cargando}
            />
          </label>

          <label className={estilos.campo}>
            Contraseña
            <input
              name="contrasena"
              type="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              disabled={cargando}
            />
          </label>

          {error && (
            <p className={estilos.error} role="alert">{error}</p>
          )}

          <button
            type="submit"
            className={estilos.botonEntrar}
            disabled={cargando}
          >
            {cargando ? 'Verificando...' : 'Entrar'}
          </button>
        </form>

        {/* Credenciales de prueba visibles mientras se usa mock */}
        <div className={estilos.usuariosPrueba} aria-label="Usuarios de prueba">
          <div>
            <strong>Administrador</strong>
            <span>admin@agromarket.com / admin123</span>
          </div>
          <div>
            <strong>Vendedor</strong>
            <span>juan@agromarket.com / vendedor123</span>
          </div>
        </div>

      </section>
    </main>
  )
}
