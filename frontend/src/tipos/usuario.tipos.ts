import { RolUsuario } from '../constantes/roles'

// Espejo de Dominio.Entidades.Usuarios.Usuario (UsuarioDto del backend)
export interface Usuario {
  id: string            // Guid
  nombre: string
  email: string
  rol: RolUsuario
  cedula?: string
  telefono?: string
  activo: boolean
  ultimoAcceso?: string  // ISO 8601
  fechaCreacion?: string // ISO 8601
}

// Subconjunto del usuario que se guarda en sesión (sin contraseña)
export interface SesionUsuario {
  id: string
  nombre: string
  email: string
  rol: RolUsuario
}

export interface CredencialesLogin {
  email: string
  contrasena: string
}
