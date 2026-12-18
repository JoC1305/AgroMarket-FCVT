import { Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { RolUsuario } from '../constantes/roles'
import { ListaGastos } from '../modulos/gastos/paginas/ListaGastos/ListaGastos'
import { RUTAS } from '../constantes/rutas'

// Layout
import { LayoutPrincipal } from '../componentes/layout/LayoutPrincipal/LayoutPrincipal'
import { RutaProtegida }   from './RutaProtegida'

// Páginas fuera de módulos
import { InicioSesion } from '../paginas/InicioSesion/InicioSesion'
import { Inicio }       from '../paginas/Inicio/Inicio'

// Inventario
import { ListaProductos }    from '../modulos/inventario/paginas/ListaProductos/ListaProductos'
import { FormularioProducto } from '../modulos/inventario/paginas/FormularioProducto/FormularioProducto'

// Ventas
import { ListaVentas }  from '../modulos/ventas/paginas/ListaVentas/ListaVentas'
import { DetalleVenta } from '../modulos/ventas/paginas/DetalleVenta/DetalleVenta'
import { NuevaVenta }   from '../modulos/ventas/paginas/NuevaVenta/NuevaVenta'

// Compras
import { ListaCompras }  from '../modulos/compras/paginas/ListaCompras/ListaCompras'
import { DetalleCompra } from '../modulos/compras/paginas/DetalleCompra/DetalleCompra'
import { NuevaCompra }   from '../modulos/compras/paginas/NuevaCompra/NuevaCompra'

// Créditos
import { ListaCreditos }  from '../modulos/creditos/paginas/ListaCreditos/ListaCreditos'
import { DetalleCredito } from '../modulos/creditos/paginas/DetalleCredito/DetalleCredito'

// Clientes
import { ListaClientes }    from '../modulos/clientes/paginas/ListaClientes/ListaClientes'
import { FormularioCliente } from '../modulos/clientes/paginas/FormularioCliente/FormularioCliente'

// Proveedores
import { ListaProveedores }    from '../modulos/proveedores/paginas/ListaProveedores/ListaProveedores'
import { FormularioProveedor } from '../modulos/proveedores/paginas/FormularioProveedor/FormularioProveedor'

// Usuarios (solo Admin)
import { ListaUsuarios }    from '../modulos/usuarios/paginas/ListaUsuarios/ListaUsuarios'
import { FormularioUsuario } from '../modulos/usuarios/paginas/FormularioUsuario/FormularioUsuario'

// Reportes (solo Admin) — un único dashboard que renderiza todo inline
import { DashboardReportes } from '../modulos/reportes/paginas/DashboardReportes/DashboardReportes'

function ConLayout() {
  return (
    <LayoutPrincipal>
      <Outlet />
    </LayoutPrincipal>
  )
}

export function Enrutador() {
  return (
    <Routes>
      {/* Pública */}
      <Route path={RUTAS.inicioSesion} element={<InicioSesion />} />

      {/* Cualquier usuario autenticado */}
      <Route element={<RutaProtegida />}>
        <Route element={<ConLayout />}>
          <Route path={RUTAS.inicio} element={<Inicio />} />

          <Route path={RUTAS.inventario}        element={<ListaProductos />} />
          <Route path={RUTAS.inventarioNuevo}   element={<FormularioProducto />} />
          <Route path="/inventario/:id/editar"  element={<FormularioProducto />} />

          <Route path={RUTAS.ventas}      element={<ListaVentas />} />
          <Route path={RUTAS.ventasNueva} element={<NuevaVenta />} />
          <Route path="/ventas/:id/editar" element={<NuevaVenta />} />
          <Route path="/ventas/:id"       element={<DetalleVenta />} />

          <Route path={RUTAS.compras}      element={<ListaCompras />} />
          <Route path={RUTAS.comprasNueva} element={<NuevaCompra />} />
          <Route path="/compras/:id/editar" element={<NuevaCompra />} />
          <Route path="/compras/:id"       element={<DetalleCompra />} />

          <Route path={RUTAS.creditos} element={<ListaCreditos />} />
          <Route path="/creditos/:id"  element={<DetalleCredito />} />

          <Route path={RUTAS.clientes}      element={<ListaClientes />} />
          <Route path={RUTAS.clientesNuevo} element={<FormularioCliente />} />
          <Route path="/clientes/:id/editar" element={<FormularioCliente />} />

          <Route path={RUTAS.proveedores}      element={<ListaProveedores />} />
          <Route path={RUTAS.proveedoresNuevo} element={<FormularioProveedor />} />
          <Route path="/proveedores/:id/editar" element={<FormularioProveedor />} />
        </Route>
      </Route>

      {/* Solo Administrador */}
      <Route element={<RutaProtegida soloRol={RolUsuario.Administrador} />}>
        <Route element={<ConLayout />}>
          <Route path={RUTAS.usuarios}      element={<ListaUsuarios />} />
          <Route path={RUTAS.usuariosNuevo} element={<FormularioUsuario />} />
          <Route path="/usuarios/:id/editar" element={<FormularioUsuario />} />

          {/* Reportes: una sola ruta, todos los reportes se renderizan inline */}
          <Route path={RUTAS.gastos}   element={<ListaGastos />} />
          <Route path={RUTAS.reportes} element={<DashboardReportes />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={RUTAS.inicio} replace />} />
    </Routes>
  )
}
