import { useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import { estaEnPeriodo } from '../../../../hooks/useFiltroFecha'
import type { EstadoFiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import type { Venta } from '../../../../tipos/venta.tipos'
import type { Cliente } from '../../../../tipos/cliente.tipos'
import type { Usuario } from '../../../../tipos/usuario.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })
function formatearFecha(iso: string) {
  return new Intl.DateTimeFormat('es-EC', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso))
}
function formatearHora(iso: string) {
  return new Intl.DateTimeFormat('es-EC', { hour: '2-digit', minute: '2-digit' }).format(new Date(iso))
}

const etiquetaMetodo: Record<string, string> = {
  Efectivo: 'Efectivo', Credito: 'Crédito',
  TarjetaDebito: 'Tarjeta débito', TransferenciaBancaria: 'Transferencia', Otro: 'Otro',
}

interface Props { filtro: EstadoFiltroPeriodo }

export function ReporteVentas({ filtro }: Props) {
  const { ventas: ventasData, clientes: clientesData, usuarios: usuariosData } = useColecciones(['ventas', 'clientes', 'usuarios'])
  const ventas     = ventasData    as unknown as Venta[]
  const clienteMap = Object.fromEntries((clientesData as unknown as Cliente[]).map(c => [c.id, c.nombre]))
  const usuarioMap = Object.fromEntries((usuariosData as unknown as Usuario[]).map(u => [String(u.id), u.nombre]))
  const filtradas = useMemo(() =>
    ventas.filter(v => estaEnPeriodo(v.fecha, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)),
    [filtro, ventas, clienteMap, usuarioMap]
  )

  const totalVendido     = filtradas.reduce((s, v) => s + v.total, 0)
  const promedioPorVenta = filtradas.length ? totalVendido / filtradas.length : 0

  // Datos para la gráfica de líneas: ventas agrupadas por día
  const ventasPorDia = useMemo(() => {
    const mapa: Record<string, number> = {}
    filtradas.forEach(v => {
      const dia = v.fecha.slice(0, 10)
      mapa[dia] = (mapa[dia] ?? 0) + v.total
    })
    return Object.entries(mapa)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dia, total]) => ({
        dia: new Intl.DateTimeFormat('es-EC', { day: '2-digit', month: '2-digit' }).format(new Date(dia)),
        total,
      }))
  }, [filtradas, ventas, clienteMap, usuarioMap])

  const paginacion = usePaginacion(filtradas, 10)

  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Ventas por día</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={ventasPorDia} margin={{ top: 5, right: 24, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis dataKey="dia" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
            <Tooltip formatter={(v: number) => fmt.format(v)} />
            <Line type="monotone" dataKey="total" name="Total" stroke="#003d28" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '10% 10% 8% 18% 14% 14% 10% 8% 8%' }}>
              <span>Factura</span><span>Fecha</span><span>Hora</span>
              <span>Cliente</span><span>Vendedor</span><span>Método</span>
              <span>Tipo</span><span className={estilos.der}>Total</span><span />
            </div>
            {paginacion.datosPagina.length === 0
              ? <p className={estilos.vacio}>Sin ventas en el período seleccionado.</p>
              : paginacion.datosPagina.map(v => (
                <div key={v.id} className={estilos.fila} style={{ gridTemplateColumns: '10% 10% 8% 18% 14% 14% 10% 8% 8%' }}>
                  <span>{v.numeroFactura}</span>
                  <span>{formatearFecha(v.fecha)}</span>
                  <span>{formatearHora(v.fecha)}</span>
                  <span>{v.clienteId ? (clienteMap[v.clienteId] ?? '—') : 'Consumidor final'}</span>
                  <span>{usuarioMap[v.usuarioId] ?? v.usuarioId}</span>
                  <span>{etiquetaMetodo[v.metodoPago] ?? v.metodoPago}</span>
                  <span>{v.esCredito ? 'Crédito' : 'Contado'}</span>
                  <strong className={estilos.der}>{fmt.format(v.total)}</strong>
                  <span />
                </div>
              ))
            }
            {filtradas.length > 0 && (
              <div className={`${estilos.fila} ${estilos.filaTotales}`} style={{ gridTemplateColumns: '10% 10% 8% 18% 14% 14% 10% 8% 8%' }}>
                <span /><span /><span /><span /><span /><span />
                <span>TOTAL</span>
                <strong className={estilos.der}>{fmt.format(totalVendido)}</strong>
                <span />
              </div>
            )}
          </div>
        </div>
        <Paginacion pagina={paginacion.pagina} totalPaginas={paginacion.totalPaginas}
          total={filtradas.length} tamanoPagina={10}
          onIrAPagina={paginacion.irAPagina} onSiguiente={paginacion.paginaSiguiente}
          onAnterior={paginacion.paginaAnterior} />
      </div>
    </div>
  )
}
