import estilos from './Insignia.module.css'

type ColorInsignia = 'verde' | 'rojo' | 'amarillo' | 'azul' | 'gris'

interface InsigniaProps {
  texto: string
  color?: ColorInsignia
}

export function Insignia({ texto, color = 'gris' }: InsigniaProps) {
  return (
    <span className={`${estilos.insignia} ${estilos[color]}`}>
      {texto}
    </span>
  )
}
