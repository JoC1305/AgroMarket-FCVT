import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { estaEnPeriodo } from '../../../../hooks/useFiltroFecha'
import type { EstadoFiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import type { Venta } from '../../../../tipos/venta.tipos'
import type { Producto } from '../../../../tipos/producto.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmt     = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

interface Props { filtro: EstadoFiltroPeriodo }

export function ReporteMasVendidos({ filtro }: Props) {
  const { ventas: ventasData, productos: productosData } = useColecciones(['ventas', 'productos'])
  const ventas  = ventasData   as unknown as Venta[]
  const prodMap = Object.fromEntries((productosData as Producto[]).map(p => [p.id, p.nombre]))
  const filtradas = useMemo(() =>
    ventas.filter(v => estaEnPeriodo(v.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)),
    [filtro, ventas, prodMap]
  )

  const datos = useMemo(() => {
    const conteo: Record<string, { cantidad: number; total: number }> = {}
    filtradas.forEach(v => v.detalles.forEach(d => {
      if (!conteo[d.productoId]) conteo[d.productoId] = { cantidad: 0, total: 0 }
      conteo[d.productoId].cantidad += d.cantidad
      conteo[d.productoId].total    += d.cantidad * d.precioUnitario
    }))
    const totalCantidad = Object.values(conteo).reduce((s, c) => s + c.cantidad, 0)
    return Object.entries(conteo)
      .sort(([, a], [, b]) => b.cantidad - a.cantidad)
      .map(([id, c]) => ({
        id, nombre: prodMap[id] ?? id,
        cantidad: c.cantidad, total: c.total,
        porcentaje: totalCantidad ? (c.cantidad / totalCantidad) * 100 : 0,
      }))
  }, [filtradas, ventas, prodMap])

  const grafData = datos.slice(0, 8).map(d => ({ nombre: d.nombre.slice(0, 20), cantidad: d.cantidad }))

  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Top productos más vendidos</h3>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={grafData} layout="vertical" margin={{ left: 10, right: 24 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="nombre" tick={{ fontSize: 9 }} width={140} />
            <Tooltip />
            <Bar dataKey="cantidad" name="Unidades" fill="#003d28" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '40% 15% 25% 20%' }}>
              <span>Producto</span><span className={estilos.cen}>Cantidad</span>
              <span className={estilos.der}>Total</span><span className={estilos.der}>%</span>
            </div>
            {datos.length === 0
              ? <p className={estilos.vacio}>Sin ventas en el período.</p>
              : datos.map(d => (
                <div key={d.id} className={estilos.fila} style={{ gridTemplateColumns: '40% 15% 25% 20%' }}>
                  <span>{d.nombre}</span>
                  <strong className={estilos.cen}>{d.cantidad}</strong>
                  <span className={estilos.der}>{fmt.format(d.total)}</span>
                  <span className={estilos.der}>{d.porcentaje.toFixed(1)}%</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  )
}
