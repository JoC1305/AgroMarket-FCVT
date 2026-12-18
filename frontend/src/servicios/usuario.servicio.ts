import type { SesionUsuario, CredencialesLogin, Usuario } from '../tipos/usuario.tipos'
import { RolUsuario } from '../constantes/roles'
import { http, guardarToken, type RespuestaCreado } from './http'

interface RespuestaSesion {
  token: string
  expira: string
  usuario: Usuario
}

/** CU-01: inicia sesión en la API y guarda el token JWT. */
export async function iniciarSesion(credenciales: CredencialesLogin): Promise<SesionUsuario> {
  const respuesta = await http.post<RespuestaSesion>('/auth/login', credenciales)
  guardarToken(respuesta.token)
  const { id, nombre, email, rol } = respuesta.usuario
  return { id, nombre, email, rol }
}

export async function obtenerTodos(): Promise<Usuario[]> {
  return http.get<Usuario[]>('/usuarios')
}

export async function obtenerPorId(id: string): Promise<Usuario> {
  const usuario = (await obtenerTodos()).find((u) => u.id === id)
  if (!usuario) throw new Error(`Usuario con id ${id} no encontrado`)
  return usuario
}

export async function crear(datos: Omit<Usuario, 'id'> & { contrasena: string }): Promise<Usuario> {
  const { id } = await http.post<RespuestaCreado>('/usuarios', {
    nombre: datos.nombre,
    email: datos.email,
    contrasena: datos.contrasena,
    rol: datos.rol,
    cedula: datos.cedula,
    telefono: datos.telefono,
  })
  return obtenerPorId(id)
}

/** Si se envía "contrasena" se cambia; si no, se conserva la actual. */
export async function actualizar(id: string, cambios: Partial<Omit<Usuario, 'id'>> & { contrasena?: string }): Promise<Usuario> {
  const nuevo = { ...(await obtenerPorId(id)), ...cambios }
  await http.put(`/usuarios/${id}`, {
    nombre: nuevo.nombre,
    email: nuevo.email,
    rol: nuevo.rol,
    cedula: nuevo.cedula,
    telefono: nuevo.telefono,
    activo: nuevo.activo,
    contrasena: cambios.contrasena || null,
  })
  return obtenerPorId(id)
}

export async function eliminar(id: string): Promise<void> {
  await http.delete(`/usuarios/${id}`)
}

// Helpers de rol
export function etiquetaRol(rol: RolUsuario): string {
  return rol === RolUsuario.Administrador ? 'Administrador' : 'Vendedor'
}
