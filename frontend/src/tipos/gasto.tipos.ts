// Entidad Gasto — no existe aún en el backend, se crea para los reportes
// financieros (Estado de Ingresos y Gastos, Flujo de Caja)

export enum CategoriaGasto {
  Operativo = 'Operativo',   // alquiler, servicios, sueldos, transporte...
  Otro      = 'Otro',        // gastos no clasificados
}

export interface Gasto {
  id: string
  fecha: string             // ISO 8601
  descripcion: string
  monto: number
  categoria: CategoriaGasto
  usuarioId: string         // quien registró el gasto
}
