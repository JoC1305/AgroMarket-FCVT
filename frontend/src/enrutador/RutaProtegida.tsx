import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { RUTAS } from '../constantes/rutas'
import { RolUsuario } from '../constantes/roles'
import { Cargando } from '../componentes/comunes/Cargando/Cargando'

interface RutaProtegidaProps {
  // Si se indica, solo ese rol puede acceder. Sin restricción si se omite.
  soloRol?: RolUsuario
}

export function RutaProtegida({ soloRol }: RutaProtegidaProps) {
  const { usuario, cargando } = useAuth()
  const ubicacion = useLocation()

  // Esperar a que se restaure la sesión desde localStorage
  if (cargando) return <Cargando mensaje="Verificando sesión..." />

  // Sin sesión → redirigir a login conservando la ruta de destino
  if (!usuario) {
    return <Navigate to={RUTAS.inicioSesion} state={{ desde: ubicacion }} replace />
  }

  // Rol insuficiente → redirigir al inicio sin exponer la ruta protegida
  if (soloRol !== undefined && usuario.rol !== soloRol) {
    return <Navigate to={RUTAS.inicio} replace />
  }

  // Acceso concedido → renderizar la ruta hija
  return <Outlet />
}
