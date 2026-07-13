import { createContext, useState, useEffect, type ReactNode } from 'react'
import type { SesionUsuario } from '../tipos/usuario.tipos'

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

  // Restaurar sesión desde localStorage al cargar la app
  useEffect(() => {
    const sesionGuardada = localStorage.getItem(CLAVE_SESION)
    if (sesionGuardada) {
      try {
        setUsuario(JSON.parse(sesionGuardada) as SesionUsuario)
      } catch {
        localStorage.removeItem(CLAVE_SESION)
      }
    }
    setCargando(false)
  }, [])

  function iniciarSesion(usuarioSesion: SesionUsuario) {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(usuarioSesion))
    setUsuario(usuarioSesion)
  }

  function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION)
    setUsuario(null)
  }

  return (
    <AuthContexto.Provider value={{ usuario, iniciarSesion, cerrarSesion, cargando }}>
      {children}
    </AuthContexto.Provider>
  )
}
