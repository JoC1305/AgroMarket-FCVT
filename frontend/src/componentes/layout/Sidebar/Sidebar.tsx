import { NavLink } from 'react-router-dom'
import { useAuth } from '../../../hooks/useAuth'
import { usePermiso } from '../../../hooks/usePermiso'
import { RUTAS } from '../../../constantes/rutas'
import { Icono, type NombreIcono } from '../../comunes/Icono/Icono'
import logoUrl from '@/assets/logo.png'
import estilos from './Sidebar.module.css'

interface ItemNavegacion {
  etiqueta: string
  ruta: string
  icono: NombreIcono
}

const itemsNavegacion: ItemNavegacion[] = [
  { etiqueta: 'Inicio',      ruta: RUTAS.inicio,      icono: 'inicio'      },
  { etiqueta: 'Ventas',      ruta: RUTAS.ventas,      icono: 'ventas'      },
  { etiqueta: 'Inventario',  ruta: RUTAS.inventario,  icono: 'inventario'  },
  { etiqueta: 'Compras',     ruta: RUTAS.compras,     icono: 'compras'     },
  { etiqueta: 'Créditos',    ruta: RUTAS.creditos,    icono: 'creditos'    },
  { etiqueta: 'Clientes',    ruta: RUTAS.clientes,    icono: 'clientes'    },
  { etiqueta: 'Proveedores', ruta: RUTAS.proveedores, icono: 'proveedores' },
]
export function Sidebar() {
  const { usuario, cerrarSesion } = useAuth()
  const puedeVerUsuarios = usePermiso('usuarios', 'ver')

  return (
    <aside className={estilos.sidebar} aria-label="Navegación principal">

      {/* Logo + nombre */}
      <div className={estilos.encabezado}>
        <img src={logoUrl} alt="AgroMarket FCVT" className={estilos.logo} />
        <strong className={estilos.nombreTienda}>AgroMarket FCVT</strong>
      </div>

      {/* Navegación */}
      <nav className={estilos.navegacion} aria-label="Menú principal">
        <ul className={estilos.listaNavegacion}>
          {itemsNavegacion.map((item) => (
            <li key={item.ruta}>
              <NavLink
                to={item.ruta}
                end={item.ruta === RUTAS.inicio}
                className={({ isActive }) =>
                  isActive ? estilos.enlaceActivo : estilos.enlace
                }
              >
                <Icono nombre={item.icono} tamano={18} />
                {item.etiqueta}
              </NavLink>
            </li>
          ))}

          {/* Usuarios — solo Administrador */}
          {puedeVerUsuarios && (
            <li>
              <NavLink
                to={RUTAS.usuarios}
                className={({ isActive }) =>
                  isActive ? estilos.enlaceActivo : estilos.enlace
                }
              >
                <Icono nombre="usuarios" tamano={18} />
                Usuarios
              </NavLink>
            </li>
          )}

          {/* Gastos — solo Administrador */}
          {puedeVerUsuarios && (
            <li>
              <NavLink
                to={RUTAS.gastos}
                className={({ isActive }) =>
                  isActive ? estilos.enlaceActivo : estilos.enlace
                }
              >
                <Icono nombre="calendario" tamano={18} />
                Gastos
              </NavLink>
            </li>
          )}

          {/* Reportes — solo Administrador */}
          {puedeVerUsuarios && (
            <li>
              <NavLink
                to={RUTAS.reportes}
                className={({ isActive }) =>
                  isActive ? estilos.enlaceActivo : estilos.enlace
                }
              >
                <Icono nombre="tendencia" tamano={18} />
                Reportes
              </NavLink>
            </li>
          )}
        </ul>
      </nav>

      {/* Pie: nombre de usuario + cerrar sesión */}
      <div className={estilos.pie}>
        {usuario && (
          <span className={estilos.nombreUsuario}></span>
        )}
        <button
          type="button"
          onClick={cerrarSesion}
          className={estilos.botonSalir}
        >
          <Icono nombre="salir" tamano={16} />
          Cerrar sesión
        </button>
      </div>

    </aside>
  )
}
