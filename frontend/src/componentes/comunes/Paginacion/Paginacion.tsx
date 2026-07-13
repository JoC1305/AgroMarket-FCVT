import estilos from './Paginacion.module.css'

interface PaginacionProps {
  pagina: number
  totalPaginas: number
  total: number
  tamanoPagina: number
  onIrAPagina: (pagina: number) => void
  onSiguiente: () => void
  onAnterior: () => void
}

export function Paginacion({
  pagina,
  totalPaginas,
  total,
  tamanoPagina,
  onIrAPagina,
  onSiguiente,
  onAnterior,
}: PaginacionProps) {
  const inicio = (pagina - 1) * tamanoPagina + 1
  const fin = Math.min(pagina * tamanoPagina, total)

  // Calcular el rango de páginas visibles (máx 5 botones)
  const rangoVisible = calcularRango(pagina, totalPaginas)

  return (
    <div className={estilos.contenedor} role="navigation" aria-label="Paginación">
      <span className={estilos.info} aria-live="polite">
        {total === 0 ? '0 resultados' : `${inicio}–${fin} de ${total}`}
      </span>

      <div className={estilos.controles}>
        <button
          type="button"
          onClick={onAnterior}
          disabled={pagina === 1}
          className={estilos.boton}
          aria-label="Página anterior"
        >
          ‹
        </button>

        {rangoVisible.map((num) =>
          num === '...' ? (
            <span key={`sep-${Math.random()}`} className={estilos.separador}>…</span>
          ) : (
            <button
              key={num}
              type="button"
              onClick={() => onIrAPagina(num as number)}
              className={`${estilos.boton} ${num === pagina ? estilos.activo : ''}`}
              aria-label={`Ir a página ${num}`}
              aria-current={num === pagina ? 'page' : undefined}
            >
              {num}
            </button>
          )
        )}

        <button
          type="button"
          onClick={onSiguiente}
          disabled={pagina === totalPaginas}
          className={estilos.boton}
          aria-label="Página siguiente"
        >
          ›
        </button>
      </div>
    </div>
  )
}

function calcularRango(pagina: number, total: number): (number | '...')[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1)

  if (pagina <= 3) return [1, 2, 3, 4, '...', total]
  if (pagina >= total - 2) return [1, '...', total - 3, total - 2, total - 1, total]
  return [1, '...', pagina - 1, pagina, pagina + 1, '...', total]
}
