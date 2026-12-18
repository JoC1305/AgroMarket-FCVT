// Configuración de la API del backend (.NET)
// En desarrollo apunta a http://localhost:5005/api (perfil "http" de launchSettings.json).
// Para otro servidor, defina VITE_API_URL en el archivo frontend/.env (ver .env.example).

export const configuracionApi = {
  urlBase: (import.meta.env.VITE_API_URL ?? 'http://localhost:5005/api').replace(/\/$/, ''),
  tiempoEsperaMs: 15_000,
} as const
