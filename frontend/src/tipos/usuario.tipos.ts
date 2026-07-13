import { RolUsuario } from '../constantes/roles'

// Espejo de Dominio.Entidades.Usuarios.Usuario
// Nota: el backend usa int para Id en Usuario — se mantiene como number aquí
export interface Usuario {
  id: number
  nombre: string
  email: string
  rol: RolUsuario
  cedula?: string
  telefono?: string
  activo: boolean
  ultimoAcceso?: string  // ISO 8601
}

// Subconjunto del usuario que se guarda en sesión (sin contraseña)
export interface SesionUsuario {
  id: number
  nombre: string
  email: string
  rol: RolUsuario
}

export interface CredencialesLogin {
  email: string
  contrasena: string
}
