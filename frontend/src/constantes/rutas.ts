// Rutas nombradas de la aplicación
// Usar siempre estas constantes en lugar de strings literales
export const RUTAS = {
  inicio: '/',
  inicioSesion: '/login',

  inventario: '/inventario',
  inventarioNuevo: '/inventario/nuevo',
  inventarioEditar: (id: string) => `/inventario/${id}/editar`,

  ventas: '/ventas',
  ventasNueva: '/ventas/nueva',
  ventasEditar: (id: string) => `/ventas/${id}/editar`,
  ventasDetalle: (id: string) => `/ventas/${id}`,

  compras: '/compras',
  comprasNueva: '/compras/nueva',
  comprasEditar: (id: string) => `/compras/${id}/editar`,
  comprasDetalle: (id: string) => `/compras/${id}`,

  creditos: '/creditos',
  creditosDetalle: (id: string) => `/creditos/${id}`,

  clientes: '/clientes',
  clientesNuevo: '/clientes/nuevo',
  clientesEditar: (id: string) => `/clientes/${id}/editar`,

  proveedores: '/proveedores',
  proveedoresNuevo: '/proveedores/nuevo',
  proveedoresEditar: (id: string) => `/proveedores/${id}/editar`,

  usuarios: '/usuarios',
  usuariosNuevo: '/usuarios/nuevo',
  usuariosEditar: (id: string) => `/usuarios/${id}/editar`,
  // Reportes (solo admin)
  gastos:                      '/gastos',
  reportes:                    '/reportes',
  reportesVentas:              '/reportes/ventas',
  reportesVentasMetodoPago:    '/reportes/ventas-metodo-pago',
  reportesCreditos:            '/reportes/creditos',
  reportesAbonos:              '/reportes/abonos',
  reportesIngresosGastos:      '/reportes/ingresos-gastos',
  reportesFlujoCaja:           '/reportes/flujo-caja',
  reportesInventario:          '/reportes/inventario',
  reportesBajoStock:           '/reportes/bajo-stock',
  reportesKardex:              '/reportes/kardex',
  reportesMasVendidos:         '/reportes/mas-vendidos',
  reportesRentabilidad:        '/reportes/rentabilidad',
  reportesCierreDiario:        '/reportes/cierre-diario',
} as const
