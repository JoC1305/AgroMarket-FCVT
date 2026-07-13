import { useContext } from 'react'
import { AuthContexto } from '../contextos/AuthContexto'

export function useAuth() {
  const contexto = useContext(AuthContexto)
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de <AuthProveedor>')
  }
  return contexto
}
