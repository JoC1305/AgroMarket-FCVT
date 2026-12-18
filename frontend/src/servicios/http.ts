import { configuracionApi } from '../config/api'

// Cliente HTTP único para hablar con la API del backend.
// - Agrega el token JWT de la sesión en la cabecera Authorization.
// - Convierte los errores del backend ({ codigo, mensaje }) en ErrorApi.
// - Si el token venció (401), limpia la sesión y avisa a la app con un evento.

const CLAVE_TOKEN = 'agromarket_token'
export const EVENTO_SESION_EXPIRADA = 'agromarket:sesion-expirada'

export class ErrorApi extends Error {
  readonly estado: number
  readonly codigo?: string

  constructor(mensaje: string, estado: number, codigo?: string) {
    super(mensaje)
    this.name = 'ErrorApi'
    this.estado = estado
    this.codigo = codigo
  }
}

export function guardarToken(token: string) {
  localStorage.setItem(CLAVE_TOKEN, token)
}

export function obtenerToken(): string | null {
  return localStorage.getItem(CLAVE_TOKEN)
}

export function borrarToken() {
  localStorage.removeItem(CLAVE_TOKEN)
}

/** Mensaje legible para mostrar al usuario a partir de cualquier error. */
export function mensajeError(error: unknown, porDefecto: string): string {
  if (error instanceof ErrorApi) return error.message
  return porDefecto
}

type Metodo = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

async function peticion<T>(metodo: Metodo, ruta: string, cuerpo?: unknown): Promise<T> {
  const controlador = new AbortController()
  const temporizador = setTimeout(() => controlador.abort(), configuracionApi.tiempoEsperaMs)
  const token = obtenerToken()

  let respuesta: Response
  try {
    respuesta = await fetch(`${configuracionApi.urlBase}${ruta}`, {
      method: metodo,
      headers: {
        Accept: 'application/json',
        ...(cuerpo !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: cuerpo !== undefined ? JSON.stringify(cuerpo) : undefined,
      signal: controlador.signal,
    })
  } catch {
    throw new ErrorApi('No se pudo conectar con el servidor. Verifique que la API esté en ejecución.', 0)
  } finally {
    clearTimeout(temporizador)
  }

  const texto = await respuesta.text()
  const datos = texto ? JSON.parse(texto) : undefined

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) {
      borrarToken()
      window.dispatchEvent(new Event(EVENTO_SESION_EXPIRADA))
    }
    const mensaje =
      datos?.mensaje ??
      (respuesta.status === 403 ? 'No tiene permisos para realizar esta acción.' : 'Ocurrió un error al procesar la solicitud.')
    throw new ErrorApi(mensaje, respuesta.status, datos?.codigo)
  }

  return datos as T
}

export const http = {
  get: <T>(ruta: string) => peticion<T>('GET', ruta),
  post: <T = void>(ruta: string, cuerpo?: unknown) => peticion<T>('POST', ruta, cuerpo),
  put: <T = void>(ruta: string, cuerpo?: unknown) => peticion<T>('PUT', ruta, cuerpo),
  patch: <T = void>(ruta: string, cuerpo?: unknown) => peticion<T>('PATCH', ruta, cuerpo),
  delete: <T = void>(ruta: string) => peticion<T>('DELETE', ruta),
}

/** Respuesta del backend al crear un recurso (201 Created). */
export interface RespuestaCreado {
  id: string
}
