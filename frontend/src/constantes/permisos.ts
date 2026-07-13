import { RolUsuario } from './roles'

// Acciones posibles sobre cada módulo
export interface PermisosModulo {
  ver: boolean
  crear: boolean
  editar: boolean
  eliminar: boolean
}

// Acciones especiales por módulo que no encajan en el CRUD estándar
export interface PermisosVentas extends PermisosModulo {
  registrarPago: boolean
}

export interface PermisosCompras extends PermisosModulo {
  cambiarEstado: boolean
}

export interface PermisosCreditos extends PermisosModulo {
  registrarPago: boolean
}

export interface MapaPermisos {
  inventario: PermisosModulo
  ventas: PermisosVentas
  compras: PermisosCompras
  creditos: PermisosCreditos
  clientes: PermisosModulo
  proveedores: PermisosModulo
  usuarios: PermisosModulo
}

const permisosAdministrador: MapaPermisos = {
  inventario:  { ver: true,  crear: true,  editar: true,  eliminar: true  },
  ventas:      { ver: true,  crear: true,  editar: true,  eliminar: true,  registrarPago: true  },
  compras:     { ver: true,  crear: true,  editar: true,  eliminar: true,  cambiarEstado: true  },
  creditos:    { ver: true,  crear: true,  editar: true,  eliminar: true,  registrarPago: true  },
  clientes:    { ver: true,  crear: true,  editar: true,  eliminar: true  },
  proveedores: { ver: true,  crear: true,  editar: true,  eliminar: true  },
  usuarios:    { ver: true,  crear: true,  editar: true,  eliminar: true  },
}

const permisosVendedor: MapaPermisos = {
  inventario:  { ver: true,  crear: true,  editar: true,  eliminar: false },
  ventas:      { ver: true,  crear: true,  editar: true,  eliminar: false, registrarPago: true  },
  compras:     { ver: true,  crear: true,  editar: false, eliminar: false, cambiarEstado: true  },
  creditos:    { ver: true,  crear: false, editar: false, eliminar: false, registrarPago: true  },
  clientes:    { ver: true,  crear: true,  editar: true,  eliminar: false },
  proveedores: { ver: true,  crear: true,  editar: true,  eliminar: false },
  usuarios:    { ver: false, crear: false, editar: false, eliminar: false },
}

export const PERMISOS: Record<RolUsuario, MapaPermisos> = {
  [RolUsuario.Administrador]: permisosAdministrador,
  [RolUsuario.Vendedor]: permisosVendedor,
}
