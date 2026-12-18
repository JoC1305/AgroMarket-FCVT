import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import { estaEnPeriodo } from '../../../../hooks/useFiltroFecha'
import type { EstadoFiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import type { Credito } from '../../../../tipos/credito.tipos'
import type { Cliente } from '../../../../tipos/cliente.tipos'
import { EstadoCredito } from '../../../../tipos/credito.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })
const fmtFecha = (iso: string) => new Intl.DateTimeFormat('es-EC', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso))


const colorBadge: Record<EstadoCredito, string> = {
  [EstadoCredito.Pendiente]:   estilos.badgePendiente,
  [EstadoCredito.PagoParcial]: estilos.badgePagoParcial,
  [EstadoCredito.Pagado]:      estilos.badgePagado,
  [EstadoCredito.Vencido]:     estilos.badgeVencido,
}
const etiquetaEstado: Record<EstadoCredito, string> = {
  [EstadoCredito.Pendiente]: 'Pendiente', [EstadoCredito.PagoParcial]: 'Pago parcial',
  [EstadoCredito.Pagado]: 'Pagado', [EstadoCredito.Vencido]: 'Vencido',
}
const colorBarra: Record<EstadoCredito, string> = {
  [EstadoCredito.Pendiente]:   '#9b6b00',
  [EstadoCredito.PagoParcial]: '#2c5f91',
  [EstadoCredito.Pagado]:      '#18794e',
  [EstadoCredito.Vencido]:     '#c2473e',
}

interface Props { filtro: EstadoFiltroPeriodo }

export function ReporteCreditos({ filtro }: Props) {
  const { creditos: creditosData, clientes: clientesData } = useColecciones(['creditos', 'clientes'])
  const creditos   = creditosData as unknown as Credito[]
  const clienteMap = Object.fromEntries((clientesData as unknown as Cliente[]).map(c => [c.id, c.nombre]))
  const filtrados = useMemo(() =>
    creditos.filter(c => estaEnPeriodo(c.fechaCreacion, filtro.periodo, filtro.fechaDesde, filtro.fechaHasta)),
    [filtro, creditos, clienteMap]
  )

  const activos          = filtrados.filter(c => c.estado !== EstadoCredito.Pagado)
  const totalPendiente   = activos.reduce((s, c) => s + (c.montoTotal - c.montoPagado), 0)
  const totalRecuperado  = filtrados.reduce((s, c) => s + c.montoPagado, 0)

  const porEstado = useMemo(() => {
    const mapa: Record<string, { conteo: number; monto: number }> = {}
    filtrados.forEach(c => {
      if (!mapa[c.estado]) mapa[c.estado] = { conteo: 0, monto: 0 }
      mapa[c.estado].conteo++
      mapa[c.estado].monto += c.montoTotal - c.montoPagado
    })
    return Object.entries(mapa).map(([estado, d]) => ({
      estado,
      nombre: etiquetaEstado[estado as EstadoCredito] ?? estado,
      conteo: d.conteo,
      monto: d.monto,
      color: colorBarra[estado as EstadoCredito] ?? '#59646f',
    }))
  }, [filtrados, creditos, clienteMap])

  const paginacion = usePaginacion(filtrados, 10)

  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Créditos por estado</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={porEstado} margin={{ top: 5, right: 24, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis dataKey="nombre" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip formatter={(v: number) => String(v)} />
            <Bar dataKey="conteo" name="Cantidad" radius={[4, 4, 0, 0]}>
              {porEstado.map((e, i) => <Cell key={i} fill={e.color} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '22% 12% 14% 14% 14% 12% 12%' }}>
              <span>Cliente</span><span>Fecha</span>
              <span className={estilos.der}>Monto orig.</span>
              <span className={estilos.der}>Pagado</span>
              <span className={estilos.der}>Saldo</span>
              <span className={estilos.cen}>Estado</span><span />
            </div>
            {paginacion.datosPagina.length === 0
              ? <p className={estilos.vacio}>Sin créditos en el período.</p>
              : paginacion.datosPagina.map(c => (
                <div key={c.id} className={estilos.fila} style={{ gridTemplateColumns: '22% 12% 14% 14% 14% 12% 12%' }}>
                  <strong>{clienteMap[c.clienteId] ?? c.clienteId}</strong>
                  <span>{fmtFecha(c.fechaCreacion)}</span>
                  <span className={estilos.der}>{fmt.format(c.montoTotal)}</span>
                  <span className={estilos.der}>{fmt.format(c.montoPagado)}</span>
                  <strong className={estilos.der}>{fmt.format(c.montoTotal - c.montoPagado)}</strong>
                  <div className={estilos.cen}>
                    <span className={colorBadge[c.estado]}>{etiquetaEstado[c.estado]}</span>
                  </div>
                  <span />
                </div>
              ))
            }
          </div>
        </div>
        <Paginacion pagina={paginacion.pagina} totalPaginas={paginacion.totalPaginas}
          total={filtrados.length} tamanoPagina={10}
          onIrAPagina={paginacion.irAPagina} onSiguiente={paginacion.paginaSiguiente}
          onAnterior={paginacion.paginaAnterior} />
      </div>
    </div>
  )
}
