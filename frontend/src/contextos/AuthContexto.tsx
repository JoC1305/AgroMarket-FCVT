import { createContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { SesionUsuario } from '../tipos/usuario.tipos'
import { borrarToken, obtenerToken, EVENTO_SESION_EXPIRADA } from '../servicios/http'

const CLAVE_SESION = 'agromarket_sesion'

interface AuthContextoValor {
  usuario: SesionUsuario | null
  iniciarSesion: (usuario: SesionUsuario) => void
  cerrarSesion: () => void
  cargando: boolean
}

export const AuthContexto = createContext<AuthContextoValor | null>(null)

interface AuthProveedorProps {
  children: ReactNode
}

export function AuthProveedor({ children }: AuthProveedorProps) {
  const [usuario, setUsuario] = useState<SesionUsuario | null>(null)
  const [cargando, setCargando] = useState(true)

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem(CLAVE_SESION)
    borrarToken()
    setUsuario(null)
  }, [])

  // Restaurar sesión desde localStorage al cargar la app (solo si también hay token)
  useEffect(() => {
    const sesionGuardada = localStorage.getItem(CLAVE_SESION)
    if (sesionGuardada && obtenerToken()) {
      try {
        setUsuario(JSON.parse(sesionGuardada) as SesionUsuario)
      } catch {
        localStorage.removeItem(CLAVE_SESION)
      }
    } else {
      localStorage.removeItem(CLAVE_SESION)
    }
    setCargando(false)
  }, [])

  // Si la API responde 401 (token vencido o inválido) se cierra la sesión y la ruta protegida lleva al login.
  useEffect(() => {
    window.addEventListener(EVENTO_SESION_EXPIRADA, cerrarSesion)
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, cerrarSesion)
  }, [cerrarSesion])

  function iniciarSesion(usuarioSesion: SesionUsuario) {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(usuarioSesion))
    setUsuario(usuarioSesion)
  }

  return (
    <AuthContexto.Provider value={{ usuario, iniciarSesion, cerrarSesion, cargando }}>
      {children}
    </AuthContexto.Provider>
  )
}
