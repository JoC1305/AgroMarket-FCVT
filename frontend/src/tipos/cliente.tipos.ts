// Espejo de Dominio.Entidades.Clientes.Cliente
export interface Cliente {
  id: string
  cedula: string
  nombre: string
  telefono: string
  correo: string
  fechaRegistro: string  // ISO 8601
  bloqueado: boolean     // solo el admin puede cambiar este campo
}
