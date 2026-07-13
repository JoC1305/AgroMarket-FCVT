import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import estilos from './Modal.module.css'

interface ModalProps {
  abierto: boolean
  titulo: string
  onCerrar: () => void
  children: ReactNode
  ancho?: 'pequeno' | 'mediano' | 'grande'
}

export function Modal({ abierto, titulo, onCerrar, children, ancho = 'mediano' }: ModalProps) {
  // Bloquear scroll del body cuando el modal está abierto
  useEffect(() => {
    if (abierto) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [abierto])

  if (!abierto) return null

  return createPortal(
    <div
      className={estilos.fondo}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-titulo"
      onClick={(e) => { if (e.target === e.currentTarget) onCerrar() }}
    >
      <div className={`${estilos.contenido} ${estilos[ancho]}`}>
        <div className={estilos.encabezado}>
          <h2 id="modal-titulo" className={estilos.titulo}>{titulo}</h2>
          <button
            type="button"
            onClick={onCerrar}
            className={estilos.botonCerrar}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>
        <div className={estilos.cuerpo}>
          {children}
        </div>
      </div>
    </div>,
    document.body
  )
}
