import { useState } from 'react'

export function useModal(abiertoPorDefecto = false) {
  const [abierto, setAbierto] = useState(abiertoPorDefecto)

  function abrir()  { setAbierto(true)  }
  function cerrar() { setAbierto(false) }
  function alternar() { setAbierto((prev) => !prev) }

  return { abierto, abrir, cerrar, alternar }
}
