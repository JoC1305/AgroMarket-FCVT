import type { InputHTMLAttributes } from 'react'
import estilos from './CampoTexto.module.css'

interface CampoTextoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
  error?: string
  type?: 'text' | 'email' | 'password' | 'search' | 'tel'
}

export function CampoTexto({
  label,
  error,
  id,
  type = 'text',
  required,
  className,
  ...resto
}: CampoTextoProps) {
  const idCampo = id ?? `campo-${label.toLowerCase().replace(/\s+/g, '-')}`

  return (
    <div className={`${estilos.grupo} ${className ?? ''}`}>
      <label htmlFor={idCampo} className={estilos.label}>
        {label}
        {required && <span className={estilos.requerido} aria-hidden="true"> *</span>}
      </label>
      <input
        id={idCampo}
        type={type}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${idCampo}-error` : undefined}
        className={`${estilos.input} ${error ? estilos.inputError : ''}`}
        {...resto}
      />
      {error && (
        <span id={`${idCampo}-error`} className={estilos.mensajeError} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
