import estilos from './Buscador.module.css'

interface BuscadorProps {
  valor: string
  onChange: (valor: string) => void
  placeholder?: string
  id?: string
}

export function Buscador({
  valor,
  onChange,
  placeholder = 'Buscar...',
  id,
}: BuscadorProps) {
  return (
    <div className={estilos.contenedor}>
      <span className={estilos.icono} aria-hidden="true">🔍</span>
      <input
        id={id}
        type="search"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={estilos.input}
        aria-label={placeholder}
      />
      {valor && (
        <button
          type="button"
          onClick={() => onChange('')}
          className={estilos.botonLimpiar}
          aria-label="Limpiar búsqueda"
        >
          ✕
        </button>
      )}
    </div>
  )
}
