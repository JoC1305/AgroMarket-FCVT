import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import type { Producto } from '../../../../tipos/producto.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

export function ReporteInventario() {
  const { productos: productosData, categorias: categoriasData } = useColecciones(['productos', 'categorias'])
  const productos  = productosData  as Producto[]
  const catMap     = Object.fromEntries((categoriasData as { id: string; nombre: string }[]).map(c => [c.id, c.nombre]))
  const activosSolo = productos.filter(p => p.activo)
  const valorTotal  = activosSolo.reduce((s, p) => s + p.stock * p.precioCompra, 0)
  // Gráfica: valor de inventario por categoría
  const porCategoria = useMemo(() => {
    const mapa: Record<string, number> = {}
    activosSolo.forEach(p => {
      const cat = catMap[p.idCategoria] ?? 'Sin categoría'
      mapa[cat] = (mapa[cat] ?? 0) + p.stock * p.precioCompra
    })
    return Object.entries(mapa)
      .sort(([, a], [, b]) => b - a)
      .map(([nombre, valor]) => ({ nombre, valor }))
  }, [productos, catMap, activosSolo, valorTotal])

  const paginacion = usePaginacion(activosSolo, 10)

  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Valor de inventario por categoría</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={porCategoria} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `$${v}`} />
            <YAxis type="category" dataKey="nombre" tick={{ fontSize: 10 }} width={130} />
            <Tooltip formatter={(v: number) => fmt.format(v)} />
            <Bar dataKey="valor" name="Valor" fill="#003d28" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '6% 20% 16% 8% 8% 12% 12% 18%' }}>
              <span>Cód.</span><span>Producto</span><span>Categoría</span>
              <span className={estilos.cen}>Stock</span><span className={estilos.cen}>Mín.</span>
              <span className={estilos.der}>P. Compra</span><span className={estilos.der}>P. Venta</span>
              <span className={estilos.der}>Valor inventario</span>
            </div>
            {paginacion.datosPagina.map(p => (
              <div key={p.id} className={estilos.fila} style={{ gridTemplateColumns: '6% 20% 16% 8% 8% 12% 12% 18%' }}>
                <span style={{ fontSize:'0.7rem', color:'var(--color-texto-suave)' }}>
                  {(p.codigoBarras ?? '').slice(-4) || '—'}
                </span>
                <strong>{p.nombre}</strong>
                <span>{catMap[p.idCategoria] ?? '—'}</span>
                <span className={estilos.cen}>{p.stock}</span>
                <span className={estilos.cen}>{p.stockMinimo}</span>
                <span className={estilos.der}>{fmt.format(p.precioCompra)}</span>
                <span className={estilos.der}>{fmt.format(p.precioVenta)}</span>
                <strong className={estilos.der}>{fmt.format(p.stock * p.precioCompra)}</strong>
              </div>
            ))}
            <div className={`${estilos.fila} ${estilos.filaTotales}`} style={{ gridTemplateColumns: '6% 20% 16% 8% 8% 12% 12% 18%' }}>
              <span /><span /><span /><span /><span /><span /><span>TOTAL</span>
              <strong className={estilos.der}>{fmt.format(valorTotal)}</strong>
            </div>
          </div>
        </div>
        <Paginacion pagina={paginacion.pagina} totalPaginas={paginacion.totalPaginas}
          total={activosSolo.length} tamanoPagina={10}
          onIrAPagina={paginacion.irAPagina} onSiguiente={paginacion.paginaSiguiente}
          onAnterior={paginacion.paginaAnterior} />
      </div>
    </div>
  )
}
