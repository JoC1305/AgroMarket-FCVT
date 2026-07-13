import { useState, useMemo } from 'react'
import type { Producto } from '../../../tipos/producto.tipos'

// Línea del carrito: producto + cantidad seleccionada
export interface LineaCarrito {
  producto: Producto
  cantidad: number
}

export function useCarritoVenta() {
  const [lineas, setLineas] = useState<LineaCarrito[]>([])

  // Agrega un producto. Si ya existe, incrementa la cantidad en 1.
  function agregarProducto(producto: Producto) {
    setLineas(prev => {
      const existente = prev.find(l => l.producto.id === producto.id)
      if (existente) {
        return prev.map(l =>
          l.producto.id === producto.id
            ? { ...l, cantidad: l.cantidad + 1 }
            : l
        )
      }
      return [...prev, { producto, cantidad: 1 }]
    })
  }

  // Actualiza la cantidad de una línea. Si queda en 0, la elimina.
  function actualizarCantidad(productoId: string, cantidad: number) {
    if (cantidad <= 0) {
      quitarProducto(productoId)
      return
    }
    setLineas(prev =>
      prev.map(l =>
        l.producto.id === productoId ? { ...l, cantidad } : l
      )
    )
  }

  function quitarProducto(productoId: string) {
    setLineas(prev => prev.filter(l => l.producto.id !== productoId))
  }

  function limpiar() {
    setLineas([])
  }

  function cargarLineas(nuevasLineas: LineaCarrito[]) {
    setLineas(nuevasLineas)
  }

  const totalVenta = useMemo(
    () => lineas.reduce((s, l) => s + l.producto.precioVenta * l.cantidad, 0),
    [lineas]
  )

  const cantidadItems = useMemo(
    () => lineas.reduce((s, l) => s + l.cantidad, 0),
    [lineas]
  )

  return {
    lineas,
    agregarProducto,
    actualizarCantidad,
    quitarProducto,
    limpiar,
    cargarLineas,
    totalVenta,
    cantidadItems,
    estaVacio: lineas.length === 0,
  }
}
