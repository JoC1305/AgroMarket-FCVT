import type { ReactNode } from 'react'
import { Sidebar } from '../Sidebar/Sidebar'
import { Header } from '../Header/Header'
import { PanelNotificaciones } from '../../comunes/PanelNotificaciones/PanelNotificaciones'
import estilos from './LayoutPrincipal.module.css'

interface LayoutPrincipalProps {
  children: ReactNode
}

export function LayoutPrincipal({ children }: LayoutPrincipalProps) {
  return (
    <div className={estilos.contenedor}>
      <Sidebar />
      <div className={estilos.principal}>
        <Header />
        <main className={estilos.contenido}>
          {children}
        </main>
      </div>
      <PanelNotificaciones />
    </div>
  )
}
