import type { ButtonHTMLAttributes, ReactNode } from 'react'
import estilos from './Boton.module.css'

type VarianteBoton = 'primario' | 'secundario' | 'peligro' | 'fantasma'
type TamanoBoton = 'pequeno' | 'mediano' | 'grande'

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton
  tamano?: TamanoBoton
  cargando?: boolean
  children: ReactNode
}

export function Boton({
  variante = 'primario',
  tamano = 'mediano',
  cargando = false,
  disabled,
  children,
  className,
  ...resto
}: BotonProps) {
  return (
    <button
      className={`${estilos.boton} ${estilos[variante]} ${estilos[tamano]} ${className ?? ''}`}
      disabled={disabled ?? cargando}
      aria-busy={cargando}
      {...resto}
    >
      {cargando ? <span className={estilos.spinnerInline} aria-hidden="true" /> : null}
      {children}
    </button>
  )
}
