import type { SesionUsuario, CredencialesLogin, Usuario } from '../tipos/usuario.tipos'
import { RolUsuario } from '../constantes/roles'
import datos from '../datos/usuarios.json'

// Estado en memoria para simular mutaciones
let usuarios: Usuario[] = datos as unknown as Usuario[]

export async function iniciarSesion(credenciales: CredencialesLogin): Promise<SesionUsuario> {
  const u = (datos as unknown as (Usuario & { contrasena: string })[])
    .find(u => u.email === credenciales.email && u.contrasena === credenciales.contrasena)
  if (!u) throw new Error('Correo o contraseña incorrectos')
  return { id: u.id, nombre: u.nombre, email: u.email, rol: u.rol }
}

export async function obtenerTodos(): Promise<Usuario[]> {
  return usuarios
}

export async function obtenerPorId(id: number): Promise<Usuario> {
  const u = usuarios.find(u => u.id === id)
  if (!u) throw new Error(`Usuario con id ${id} no encontrado`)
  return u
}

export async function crear(datos_: Omit<Usuario, 'id'> & { contrasena: string }): Promise<Usuario> {
  const nuevo: Usuario = {
    ...datos_,
    id: Math.max(...usuarios.map(u => u.id), 0) + 1,
  }
  usuarios = [...usuarios, nuevo]
  return nuevo
}

export async function actualizar(id: number, cambios: Partial<Omit<Usuario, 'id'>>): Promise<Usuario> {
  const idx = usuarios.findIndex(u => u.id === id)
  if (idx === -1) throw new Error(`Usuario con id ${id} no encontrado`)
  const actualizado = { ...usuarios[idx], ...cambios }
  usuarios = usuarios.map(u => u.id === id ? actualizado : u)
  return actualizado
}

export async function eliminar(id: number): Promise<void> {
  const existe = usuarios.some(u => u.id === id)
  if (!existe) throw new Error(`Usuario con id ${id} no encontrado`)
  usuarios = usuarios.filter(u => u.id !== id)
}

// Helpers de rol
export function etiquetaRol(rol: RolUsuario): string {
  return rol === RolUsuario.Administrador ? 'Administrador' : 'Vendedor'
}
