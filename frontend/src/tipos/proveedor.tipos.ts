// Espejo de Dominio.Entidades.Proveedores.Proveedor
export interface Proveedor {
  id: string
  ruc: string            // RUC o cédula del proveedor
  nombre: string
  telefono: string
  correo: string
  suministros: string[]  // categorías que maneja, ej: ["Fertilizantes", "Semillas"]
  activo: boolean        // activado/desactivado manualmente por el admin
}
