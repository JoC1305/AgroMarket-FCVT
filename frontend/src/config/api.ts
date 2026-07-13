// Configuración de la API
// Cuando el backend esté listo, actualizar VITE_API_URL en el archivo .env
// y reemplazar la implementación de cada servicio por llamadas HTTP

export const configuracionApi = {
  urlBase: import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api',
  tiempoEsperaMs: 10_000,
} as const
