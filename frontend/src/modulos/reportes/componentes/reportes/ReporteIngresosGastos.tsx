import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { estaEnPeriodo } from '../../../../hooks/useFiltroFecha'
import type { EstadoFiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import type { Venta } from '../../../../tipos/venta.tipos'
import type { Gasto } from '../../../../tipos/gasto.tipos'
import type { Credito } from '../../../../tipos/credito.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

interface Props { filtro: EstadoFiltroPeriodo }

export function ReporteIngresosGastos({ filtro }: Props) {
  const { ventas: ventasData, gastos: gastosData, compras: comprasData, creditos: creditosData } = useColecciones(['ventas', 'gastos', 'compras', 'creditos'])
  const ventas   = ventasData   as unknown as Venta[]
  const gastos   = gastosData   as unknown as Gasto[]
  const creditos = creditosData as unknown as Credito[]
  const compras  = comprasData.filter(c => c.estado !== 'Cancelado')
  const ventasFiltradas  = useMemo(() => ventas.filter(v => estaEnPeriodo(v.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)), [filtro, ventas, gastos, creditos, compras])
  const gastosFiltrados  = useMemo(() => gastos.filter(g => estaEnPeriodo(g.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)), [filtro, ventas, gastos, creditos, compras])
  const comprasFiltradas = useMemo(() => compras.filter(c => estaEnPeriodo(c.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)), [filtro, ventas, gastos, creditos, compras])

  const ventasContado  = ventasFiltradas.filter(v => !v.esCredito).reduce((s, v) => s + v.total, 0)
  const cobrosCredito  = creditos.flatMap(c => c.pagos)
    .filter(p => estaEnPeriodo(p.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta))
    .reduce((s, p) => s + p.monto, 0)
  const totalIngresos  = ventasContado + cobrosCredito
  const totalCompras   = comprasFiltradas.reduce((s, c) => s + c.total, 0)
  const totalGastosOp  = gastosFiltrados.reduce((s, g) => s + g.monto, 0)
  const totalGastos    = totalCompras + totalGastosOp
  const utilidad       = totalIngresos - totalGastos

  const grafData = [
    { concepto: 'Ventas contado',      monto: ventasContado, fill: '#003d28' },
    { concepto: 'Cobro créditos',      monto: cobrosCredito, fill: '#0d6a55' },
    { concepto: 'Compras proveedores', monto: totalCompras,  fill: '#ff715f' },
    { concepto: 'Gastos operativos',   monto: totalGastosOp, fill: '#c2473e' },
  ]

  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Composición de ingresos y gastos</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={grafData} layout="vertical" margin={{ left: 10, right: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis type="number" tick={{ fontSize: 10 }} tickFormatter={v => `$${v}`} />
            <YAxis type="category" dataKey="concepto" tick={{ fontSize: 10 }} width={160} />
            <Tooltip formatter={(v: number) => fmt.format(v)} />
            <Bar dataKey="monto" name="Monto" radius={[0, 4, 4, 0]}>
              {grafData.map((d, i) => (
                <rect key={i} fill={d.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla resumen */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '60% 40%' }}>
              <span>Concepto</span><span className={estilos.der}>Monto</span>
            </div>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '60% 40%', background:'#e8f3ee' }}>
              <span>➕ INGRESOS</span><span />
            </div>
            {[
              { label: 'Ventas de contado', val: ventasContado },
              { label: 'Cobro de créditos', val: cobrosCredito },
            ].map(r => (
              <div key={r.label} className={estilos.fila} style={{ gridTemplateColumns: '60% 40%' }}>
                <span>{r.label}</span><span className={estilos.der}>{fmt.format(r.val)}</span>
              </div>
            ))}
            <div className={`${estilos.fila} ${estilos.filaTotales}`} style={{ gridTemplateColumns: '60% 40%' }}>
              <span>Total ingresos</span><strong className={estilos.der}>{fmt.format(totalIngresos)}</strong>
            </div>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '60% 40%', background:'#ffe7e3' }}>
              <span>➖ GASTOS</span><span />
            </div>
            {[
              { label: 'Compras a proveedores', val: totalCompras },
              { label: 'Gastos operativos', val: totalGastosOp },
            ].map(r => (
              <div key={r.label} className={estilos.fila} style={{ gridTemplateColumns: '60% 40%' }}>
                <span>{r.label}</span><span className={estilos.der}>{fmt.format(r.val)}</span>
              </div>
            ))}
            <div className={`${estilos.fila} ${estilos.filaTotales}`} style={{ gridTemplateColumns: '60% 40%', borderTopColor:'var(--color-borde-coral)', background:'var(--color-error-fondo)', color:'var(--color-error)' }}>
              <span>Total gastos</span><strong className={estilos.der}>{fmt.format(totalGastos)}</strong>
            </div>
            <div className={`${estilos.fila} ${estilos.filaTotales}`} style={{ gridTemplateColumns: '60% 40%', background: utilidad >= 0 ? '#e8f3ee' : '#ffe7e3', color: utilidad >= 0 ? 'var(--color-exito)' : 'var(--color-error)' }}>
              <span>= {utilidad >= 0 ? 'UTILIDAD' : 'PÉRDIDA'}</span>
              <strong className={estilos.der}>{fmt.format(Math.abs(utilidad))}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
