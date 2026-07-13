import type { InputHTMLAttributes } from 'react'
import estilos from './CampoNumero.module.css'

interface CampoNumeroProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  label: string
  error?: string
  onChange?: (valor: number) => void
  prefijo?: string   // ej: "$"
  sufijo?: string    // ej: "kg"
}

export function CampoNumero({
  label,
  error,
  id,
  required,
  onChange,
  prefijo,
  sufijo,
  className,
  ...resto
}: CampoNumeroProps) {
  const idCampo = id ?? `campo-${label.toLowerCase().replace(/\s+/g, '-')}`

  function manejarCambio(e: React.ChangeEvent<HTMLInputElement>) {
    const valor = parseFloat(e.target.value)
    if (!isNaN(valor)) onChange?.(valor)
  }

  return (
    <div className={`${estilos.grupo} ${className ?? ''}`}>
      <label htmlFor={idCampo} className={estilos.label}>
        {label}
        {required && <span className={estilos.requerido} aria-hidden="true"> *</span>}
      </label>
      <div className={`${estilos.inputContenedor} ${error ? estilos.inputContenedorError : ''}`}>
        {prefijo && <span className={estilos.adorno}>{prefijo}</span>}
        <input
          id={idCampo}
          type="number"
          required={required}
          aria-invalid={!!error}
          aria-describedby={error ? `${idCampo}-error` : undefined}
          onChange={manejarCambio}
          className={estilos.input}
          {...resto}
        />
        {sufijo && <span className={estilos.adorno}>{sufijo}</span>}
      </div>
      {error && (
        <span id={`${idCampo}-error`} className={estilos.mensajeError} role="alert">
          {error}
        </span>
      )}
    </div>
  )
}
