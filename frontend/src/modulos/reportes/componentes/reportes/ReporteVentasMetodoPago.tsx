import { useMemo } from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { estaEnPeriodo } from '../../../../hooks/useFiltroFecha'
import type { EstadoFiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import type { Venta } from '../../../../tipos/venta.tipos'
import { MetodoPago } from '../../../../tipos/venta.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })
const COLORES = ['#003d28', '#0d6a55', '#ff715f', '#59646f', '#9b5c05', '#2c5f91']
const etiquetaMetodo: Record<string, string> = {
  [MetodoPago.Efectivo]: 'Efectivo', [MetodoPago.Credito]: 'Crédito',
  [MetodoPago.TarjetaDebito]: 'Tarjeta débito',
  [MetodoPago.TransferenciaBancaria]: 'Transferencia', [MetodoPago.Otro]: 'Otro',
}

interface Props { filtro: EstadoFiltroPeriodo }

export function ReporteVentasMetodoPago({ filtro }: Props) {
  const { ventas: ventasData } = useColecciones(['ventas'])
  const ventas = ventasData as unknown as Venta[]
  const filtradas = useMemo(() =>
    ventas.filter(v => estaEnPeriodo(v.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)),
    [filtro, ventas]
  )

  const totalGeneral = filtradas.reduce((s, v) => s + v.total, 0)

  const porMetodo = useMemo(() => {
    const mapa: Record<string, { conteo: number; total: number }> = {}
    filtradas.forEach(v => {
      if (!mapa[v.metodoPago]) mapa[v.metodoPago] = { conteo: 0, total: 0 }
      mapa[v.metodoPago].conteo++
      mapa[v.metodoPago].total += v.total
    })
    return Object.entries(mapa).map(([metodo, datos]) => ({
      metodo, nombre: etiquetaMetodo[metodo] ?? metodo,
      ...datos,
      porcentaje: totalGeneral ? (datos.total / totalGeneral) * 100 : 0,
    }))
  }, [filtradas, totalGeneral, ventas])

  const pieData = porMetodo.map(p => ({ name: p.nombre, value: p.total }))

  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Distribución por método de pago</h3>
        <ResponsiveContainer width="100%" height={260}>
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100}>
              {pieData.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
            </Pie>
            <Tooltip formatter={(v: number) => fmt.format(v)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '35% 20% 25% 20%' }}>
              <span>Método</span><span className={estilos.cen}>Ventas</span>
              <span className={estilos.der}>Total</span><span className={estilos.der}>%</span>
            </div>
            {porMetodo.length === 0
              ? <p className={estilos.vacio}>Sin ventas en el período.</p>
              : porMetodo.map(p => (
                <div key={p.metodo} className={estilos.fila} style={{ gridTemplateColumns: '35% 20% 25% 20%' }}>
                  <strong>{p.nombre}</strong>
                  <span className={estilos.cen}>{p.conteo}</span>
                  <span className={estilos.der}>{fmt.format(p.total)}</span>
                  <span className={estilos.der}>{p.porcentaje.toFixed(1)}%</span>
                </div>
              ))
            }
          </div>
        </div>
      </div>
    </div>
  )
}
