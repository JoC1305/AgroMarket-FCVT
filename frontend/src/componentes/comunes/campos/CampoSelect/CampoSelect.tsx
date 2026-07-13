import type { SelectHTMLAttributes } from 'react'
import estilos from './CampoSelect.module.css'

export interface OpcionSelect {
  valor: string
  etiqueta: string
}

interface CampoSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'children'> {
  label: string
  opciones: OpcionSelect[]
  error?: string
  placeholder?: string
}

export function CampoSelect({
  label,
  opciones,
  error,
  placeholder,
  id,
  required,
  className,
  ...resto
}: CampoSelectProps) {
  const idCampo = id ?? `campo-${label.toLowerCase().replace(/\s+/g, '-')}`

  return (
    <div className={`${estilos.grupo} ${className ?? ''}`}>
      <label htmlFor={idCampo} className={estilos.label}>
        {label}
        {required && <span className={estilos.requerido} aria-hidden="true"> *</span>}
      </label>
      <select
        id={idCampo}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${idCampo}-error` : undefined}
        className={`${estilos.select} ${error ? estilos.selectError : ''}`}
        {...resto}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {opciones.map((op) => (
          <option key={op.valor} value={op.valor}>
            {op.etiqueta}
          </option>
        ))}
      </select>
      {error && (
        <span id={`${idCampo}-error`} className={estilos.mensajeError} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
