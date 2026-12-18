import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { estaEnPeriodo } from '../../../../hooks/useFiltroFecha'
import type { EstadoFiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import type { Venta } from '../../../../tipos/venta.tipos'
import type { Producto } from '../../../../tipos/producto.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmt     = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

interface Props { filtro: EstadoFiltroPeriodo }

export function ReporteRentabilidad({ filtro }: Props) {
  const { ventas: ventasData, productos: productosData } = useColecciones(['ventas', 'productos'])
  const ventas  = ventasData   as unknown as Venta[]
  const prodMap = Object.fromEntries((productosData as Producto[]).map(p => [p.id, p]))
  const filtradas = useMemo(() =>
    ventas.filter(v => estaEnPeriodo(v.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)),
    [filtro, ventas, prodMap]
  )

  const datos = useMemo(() => {
    const acum: Record<string, { cantidad: number; ingreso: number; costo: number }> = {}
    filtradas.forEach(v => v.detalles.forEach(d => {
      const p = prodMap[d.productoId]
      if (!p) return
      if (!acum[d.productoId]) acum[d.productoId] = { cantidad: 0, ingreso: 0, costo: 0 }
      acum[d.productoId].cantidad += d.cantidad
      acum[d.productoId].ingreso  += d.cantidad * d.precioUnitario
      acum[d.productoId].costo    += d.cantidad * p.precioCompra
    }))
    return Object.entries(acum)
      .map(([id, a]) => ({
        id,
        nombre:      prodMap[id]?.nombre ?? id,
        precioCompra: prodMap[id]?.precioCompra ?? 0,
        precioVenta:  prodMap[id]?.precioVenta  ?? 0,
        cantidad:    a.cantidad,
        ingreso:     a.ingreso,
        costo:       a.costo,
        ganancia:    a.ingreso - a.costo,
      }))
      .sort((a, b) => b.ganancia - a.ganancia)
  }, [filtradas, ventas, prodMap])

  const totalGanancia = datos.reduce((s, d) => s + d.ganancia, 0)

  // Gráfica: top 8 por ganancia (ingreso vs costo)
  const grafData = datos.slice(0, 8).map(d => ({
    nombre:  d.nombre.slice(0, 18),
    ingreso: d.ingreso,
    costo:   d.costo,
  }))

  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Ingreso vs Costo por producto (top 8)</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={grafData} layout="vertical" margin={{ left: 10, right: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `$${v}`} />
            <YAxis type="category" dataKey="nombre" tick={{ fontSize: 9 }} width={140} />
            <Tooltip formatter={(v) => fmt.format(Number(v))} />
            <Legend />
            <Bar dataKey="ingreso" name="Ingreso" fill="#003d28" radius={[0, 4, 4, 0]} />
            <Bar dataKey="costo"   name="Costo"   fill="#ff715f" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '25% 12% 12% 10% 14% 13% 14%' }}>
              <span>Producto</span>
              <span className={estilos.der}>P. Compra</span>
              <span className={estilos.der}>P. Venta</span>
              <span className={estilos.cen}>Cant.</span>
              <span className={estilos.der}>Ingreso</span>
              <span className={estilos.der}>Costo</span>
              <span className={estilos.der}>Ganancia</span>
            </div>
            {datos.length === 0
              ? <p className={estilos.vacio}>Sin ventas en el período.</p>
              : datos.map(d => (
                <div key={d.id} className={estilos.fila} style={{ gridTemplateColumns: '25% 12% 12% 10% 14% 13% 14%' }}>
                  <span>{d.nombre}</span>
                  <span className={estilos.der}>{fmt.format(d.precioCompra)}</span>
                  <span className={estilos.der}>{fmt.format(d.precioVenta)}</span>
                  <span className={estilos.cen}>{d.cantidad}</span>
                  <span className={estilos.der}>{fmt.format(d.ingreso)}</span>
                  <span className={estilos.der}>{fmt.format(d.costo)}</span>
                  <strong className={estilos.der} style={{ color: 'var(--color-exito)' }}>{fmt.format(d.ganancia)}</strong>
                </div>
              ))
            }
            {datos.length > 0 && (
              <div className={`${estilos.fila} ${estilos.filaTotales}`} style={{ gridTemplateColumns: '25% 12% 12% 10% 14% 13% 14%' }}>
                <span /><span /><span /><span />
                <strong className={estilos.der}>{fmt.format(datos.reduce((s, d) => s + d.ingreso, 0))}</strong>
                <strong className={estilos.der}>{fmt.format(datos.reduce((s, d) => s + d.costo, 0))}</strong>
                <strong className={estilos.der}>{fmt.format(totalGanancia)}</strong>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
