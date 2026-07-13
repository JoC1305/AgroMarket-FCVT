import { useAuth } from './useAuth'
import { PERMISOS, type MapaPermisos } from '../constantes/permisos'

type Modulo = keyof MapaPermisos
type Accion = 'ver' | 'crear' | 'editar' | 'eliminar' | 'registrarPago' | 'cambiarEstado'

export function usePermiso(modulo: Modulo, accion: Accion): boolean {
  const { usuario } = useAuth()
  if (!usuario) return false

  const permisosRol = PERMISOS[usuario.rol]
  const permisosModulo = permisosRol[modulo] as unknown as Record<string, boolean>
  return permisosModulo[accion] ?? false
}
