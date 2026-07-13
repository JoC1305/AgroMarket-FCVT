import { useState, useMemo } from 'react'
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { FiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import { Icono } from '../../../../componentes/comunes/Icono/Icono'
import { MetodoPago } from '../../../../tipos/venta.tipos'
import { EstadoCredito } from '../../../../tipos/credito.tipos'
import type { Venta } from '../../../../tipos/venta.tipos'
import type { Credito } from '../../../../tipos/credito.tipos'
import type { Producto } from '../../../../tipos/producto.tipos'
import type { Gasto } from '../../../../tipos/gasto.tipos'
import type { EstadoFiltroPeriodo } from '../../../../componentes/comunes/FiltroPeriodo/FiltroPeriodo'
import type { NombreIcono } from '../../../../componentes/comunes/Icono/Icono'

import { ReporteVentas }           from '../../componentes/reportes/ReporteVentas'
import { ReporteVentasMetodoPago } from '../../componentes/reportes/ReporteVentasMetodoPago'
import { ReporteCreditos }         from '../../componentes/reportes/ReporteCreditos'
import { ReporteAbonos }           from '../../componentes/reportes/ReporteAbonos'
import { ReporteIngresosGastos }   from '../../componentes/reportes/ReporteIngresosGastos'
import { ReporteFlujoCaja }        from '../../componentes/reportes/ReporteFlujoCaja'
import { ReporteInventario }       from '../../componentes/reportes/ReporteInventario'
import { ReporteBajoStock }        from '../../componentes/reportes/ReporteBajoStock'
import { ReporteKardex }           from '../../componentes/reportes/ReporteKardex'
import { ReporteMasVendidos }      from '../../componentes/reportes/ReporteMasVendidos'
import { ReporteRentabilidad }     from '../../componentes/reportes/ReporteRentabilidad'
import { ReporteCierreDiario }     from '../../componentes/reportes/ReporteCierreDiario'

import ventasData    from '../../../../datos/ventas.json'
import comprasData   from '../../../../datos/compras.json'
import creditosData  from '../../../../datos/creditos.json'
import productosData from '../../../../datos/productos.json'
import gastosData    from '../../../../datos/gastos.json'
import estilos from './DashboardReportes.module.css'

/* ------------------------------------------------------------------ */
const fmt = new Intl.NumberFormat('es-EC', { style: 'currency', currency: 'USD' })

const ventas    = ventasData    as unknown as Venta[]
const creditos  = creditosData  as unknown as Credito[]
const productos = productosData as Producto[]
const gastos    = gastosData    as unknown as Gasto[]

const fechaMaxVenta = ventas.reduce((max, v) => v.fecha > max ? v.fecha : max, ventas[0]?.fecha ?? '')
const refDate = new Date(fechaMaxVenta)
const esMismoMes = (iso: string) => {
  const d = new Date(iso)
  return d.getMonth() === refDate.getMonth() && d.getFullYear() === refDate.getFullYear()
}

const COLORES = ['#003d28', '#0d6a55', '#ff715f', '#59646f', '#9b5c05', '#2c5f91']
const etiquetaMetodo: Record<string, string> = {
  [MetodoPago.Efectivo]: 'Efectivo', [MetodoPago.Credito]: 'Crédito',
  [MetodoPago.TarjetaDebito]: 'Tarjeta', [MetodoPago.TransferenciaBancaria]: 'Transferencia',
  [MetodoPago.Otro]: 'Otro',
}

type ReporteId = 'ventas' | 'ventas-metodo' | 'creditos' | 'abonos' |
  'ingresos-gastos' | 'flujo-caja' | 'inventario' | 'bajo-stock' |
  'kardex' | 'mas-vendidos' | 'rentabilidad' | 'cierre-diario'

interface OpcionMenu { id: ReporteId; titulo: string; icono: NombreIcono }

const opcionesMenu: OpcionMenu[] = [
  { id: 'ventas',          titulo: 'Ventas',             icono: 'ventas'     },
  { id: 'ventas-metodo',   titulo: 'Método de pago',     icono: 'creditos'   },
  { id: 'creditos',        titulo: 'Créditos',           icono: 'alertas'    },
  { id: 'abonos',          titulo: 'Abonos',             icono: 'mas'        },
  { id: 'ingresos-gastos', titulo: 'Ingresos y Gastos',  icono: 'tendencia'  },
  { id: 'flujo-caja',      titulo: 'Flujo de Caja',      icono: 'compras'    },
  { id: 'inventario',      titulo: 'Inventario',         icono: 'inventario' },
  { id: 'bajo-stock',      titulo: 'Bajo Stock',         icono: 'alertas'    },
  { id: 'kardex',          titulo: 'Kardex',             icono: 'calendario' },
  { id: 'mas-vendidos',    titulo: 'Más Vendidos',       icono: 'ventas'     },
  { id: 'rentabilidad',    titulo: 'Rentabilidad',       icono: 'tendencia'  },
  { id: 'cierre-diario',   titulo: 'Cierre Diario',      icono: 'calendario' },
]

const titulosReporte: Record<ReporteId, string> = {
  'ventas':          'Reporte de Ventas',
  'ventas-metodo':   'Ventas por Método de Pago',
  'creditos':        'Reporte de Créditos',
  'abonos':          'Reporte de Abonos',
  'ingresos-gastos': 'Estado de Ingresos y Gastos',
  'flujo-caja':      'Flujo de Caja',
  'inventario':      'Reporte de Inventario',
  'bajo-stock':      'Productos con Bajo Stock',
  'kardex':          'Kardex de Inventario',
  'mas-vendidos':    'Productos Más Vendidos',
  'rentabilidad':    'Rentabilidad por Producto',
  'cierre-diario':   'Cierre Diario de Caja',
}

/* ------------------------------------------------------------------ */
export function DashboardReportes() {
  const [reporteActivo, setReporteActivo] = useState<ReporteId | null>(null)
  const [filtroPeriodo, setFiltroPeriodo] = useState<EstadoFiltroPeriodo>({
    periodo: 'mes',
    fechaDesde: fechaMaxVenta.slice(0, 10),
    fechaHasta: fechaMaxVenta.slice(0, 10),
  })

  /* ---- KPIs ---- */
  const ventasMes   = ventas.filter(v => esMismoMes(v.fecha))
  const comprasMes  = (comprasData as unknown as { fecha: string; total: number }[]).filter(c => esMismoMes(c.fecha))
  const gastosMes   = gastos.filter(g => esMismoMes(g.fecha))

  const totalVentasMes  = ventasMes.reduce((s, v) => s + v.total, 0)
  const totalComprasMes = comprasMes.reduce((s, c) => s + c.total, 0)
  const totalGastosMes  = gastosMes.reduce((s, g) => s + g.monto, 0)

  const preciosPorProd = Object.fromEntries(productos.map(p => [p.id, { compra: p.precioCompra, venta: p.precioVenta }]))
  const utilidadMes = ventasMes.reduce((suma, v) =>
    suma + v.detalles.reduce((s, d) => {
      const p = preciosPorProd[d.productoId]
      return s + (p ? (p.venta - p.compra) * d.cantidad : 0)
    }, 0)
  , 0)

  const creditosPendientes      = creditos.filter(c => c.estado !== EstadoCredito.Pagado)
  const totalCreditosPendientes = creditosPendientes.reduce((s, c) => s + (c.montoTotal - c.montoPagado), 0)
  const valorInventario         = productos.reduce((s, p) => s + p.stock * p.precioCompra, 0)

  /* ---- Datos gráficas ---- */
  const ventasPorDia = useMemo(() => {
    const mapa: Record<string, number> = {}
    ventasMes.forEach(v => {
      const d = new Date(v.fecha).getDate().toString().padStart(2, '0')
      mapa[d] = (mapa[d] ?? 0) + v.total
    })
    return Object.entries(mapa).sort(([a], [b]) => Number(a) - Number(b)).map(([dia, total]) => ({ dia, total }))
  }, [ventasMes])

  const ventasPorMetodo = useMemo(() => {
    const mapa: Record<string, number> = {}
    ventasMes.forEach(v => { mapa[v.metodoPago] = (mapa[v.metodoPago] ?? 0) + v.total })
    return Object.entries(mapa).map(([m, total]) => ({ name: etiquetaMetodo[m] ?? m, value: total }))
  }, [ventasMes])

  const masVendidos = useMemo(() => {
    const c: Record<string, number> = {}
    ventasMes.forEach(v => v.detalles.forEach(d => { c[d.productoId] = (c[d.productoId] ?? 0) + d.cantidad }))
    return Object.entries(c).sort(([, a], [, b]) => b - a).slice(0, 5)
      .map(([id, cantidad]) => ({ nombre: (productos.find(p => p.id === id)?.nombre ?? id).slice(0, 20), cantidad }))
  }, [ventasMes])

  const ingresosVsGastos = useMemo(() => [
    { mes: 'Ene', ingresos: 320, gastos: 210 },
    { mes: 'Feb', ingresos: 450, gastos: 280 },
    { mes: 'Mar', ingresos: 380, gastos: 240 },
    { mes: 'Abr', ingresos: 510, gastos: 310 },
    { mes: 'May', ingresos: 420, gastos: 260 },
    {
      mes: new Intl.DateTimeFormat('es-EC', { month: 'short' }).format(refDate),
      ingresos: Math.round(totalVentasMes),
      gastos: Math.round(totalComprasMes + totalGastosMes),
    },
  ], [totalVentasMes, totalComprasMes, totalGastosMes])

  const sinFiltroFecha: ReporteId[] = ['inventario', 'bajo-stock', 'kardex', 'cierre-diario']

  /* ---------------------------------------------------------------- */
  return (
    <div className={estilos.pagina}>

      {/* ══ ZONA ESTÁTICA ══ */}
      <div className={estilos.zonaEstatica}>

        <div className={estilos.encabezado}>
          <p className={estilos.eyebrow}>Reportes</p>
          <h1>Dashboard de Reportes</h1>
        </div>

        {/* KPIs — 4 tarjetas exactas */}
        <section className={estilos.grillaKpi}>
          <article className={`${estilos.tarjetaKpi} ${estilos.kpiVerde}`}>
            <span>Ingresos del mes</span>
            <strong>{fmt.format(totalVentasMes)}</strong>
          </article>
          <article className={`${estilos.tarjetaKpi} ${estilos.kpiCoral}`}>
            <span>Egresos del mes</span>
            <strong>{fmt.format(totalComprasMes + totalGastosMes)}</strong>
          </article>
          <article className={`${estilos.tarjetaKpi} ${utilidadMes >= 0 ? estilos.kpiTeal : estilos.kpiCoral}`}>
            <span>Utilidades del mes</span>
            <strong>{fmt.format(utilidadMes)}</strong>
          </article>
          <article className={`${estilos.tarjetaKpi} ${estilos.kpiSlate}`}>
            <span>Valor del inventario</span>
            <strong>{fmt.format(valorInventario)}</strong>
          </article>
          <article className={`${estilos.tarjetaKpi} ${estilos.kpiCoral}`}>
            <span>Total por cobrar</span>
            <strong>{fmt.format(totalCreditosPendientes)}</strong>
          </article>
        </section>

        {/* Menú de reportes — scroll horizontal */}
        <section className={estilos.menuReportes}>
          <h2>Reportes disponibles</h2>
          <div className={estilos.menuScroll}>
            {opcionesMenu.map(op => (
              <button
                key={op.id}
                type="button"
                className={`${estilos.botonMenu} ${reporteActivo === op.id ? estilos.botonMenuActivo : ''}`}
                onClick={() => setReporteActivo(prev => prev === op.id ? null : op.id)}
              >
                <Icono nombre={op.icono} tamano={15} />
                <span>{op.titulo}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Gráficas del dashboard — solo cuando NO hay reporte activo */}
        {!reporteActivo && (
          <div className={estilos.grillaGraficas}>
            <section className={estilos.panelGrafica}>
              <h2>Ventas por día</h2>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={ventasPorDia} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
                  <XAxis dataKey="dia" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
                  <Tooltip formatter={(v: number) => fmt.format(v)} />
                  <Line type="monotone" dataKey="total" stroke="#003d28" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </section>

            <section className={estilos.panelGrafica}>
              <h2>Método de pago</h2>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={ventasPorMetodo} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={70}
                    label={({ percent }) => `${(percent * 100).toFixed(0)}%`} labelLine={false}
                  >
                    {ventasPorMetodo.map((_, i) => <Cell key={i} fill={COLORES[i % COLORES.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v: number) => fmt.format(v)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </section>

            <section className={estilos.panelGrafica}>
              <h2>Más vendidos</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={masVendidos} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
                  <XAxis type="number" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="nombre" tick={{ fontSize: 9 }} width={120} />
                  <Tooltip />
                  <Bar dataKey="cantidad" fill="#003d28" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>

            <section className={estilos.panelGrafica}>
              <h2>Ingresos vs Gastos</h2>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={ingresosVsGastos} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
                  <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${v}`} />
                  <Tooltip formatter={(v: number) => fmt.format(v)} />
                  <Legend />
                  <Bar dataKey="ingresos" name="Ingresos" fill="#003d28" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="gastos"   name="Gastos"   fill="#ff715f" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </section>
          </div>
        )}
        {reporteActivo && (
        <section className={estilos.zonaReporte}>
          <div className={estilos.reporteEncabezado}>
            <h2 className={estilos.reporteTitulo}>{titulosReporte[reporteActivo]}</h2>

            {!sinFiltroFecha.includes(reporteActivo) && (
              <div className={estilos.reporteFiltro}>
                <FiltroPeriodo estado={filtroPeriodo} onChange={setFiltroPeriodo} />
              </div>
            )}

            <div className={estilos.reporteAcciones}>
              <button type="button" className={estilos.botonExport} disabled>PDF</button>
              <button type="button" className={estilos.botonExport} disabled>Excel</button>
              <button type="button" className={estilos.botonExport} disabled>Imprimir</button>
              <button type="button" className={estilos.botonCerrar} onClick={() => setReporteActivo(null)} aria-label="Cerrar reporte">✕</button>
            </div>
          </div>

          <div className={estilos.reporteContenido}>
            {reporteActivo === 'ventas'          && <ReporteVentas           filtro={filtroPeriodo} />}
            {reporteActivo === 'ventas-metodo'   && <ReporteVentasMetodoPago filtro={filtroPeriodo} />}
            {reporteActivo === 'creditos'        && <ReporteCreditos         filtro={filtroPeriodo} />}
            {reporteActivo === 'abonos'          && <ReporteAbonos           filtro={filtroPeriodo} />}
            {reporteActivo === 'ingresos-gastos' && <ReporteIngresosGastos   filtro={filtroPeriodo} />}
            {reporteActivo === 'flujo-caja'      && <ReporteFlujoCaja        filtro={filtroPeriodo} />}
            {reporteActivo === 'inventario'      && <ReporteInventario />}
            {reporteActivo === 'bajo-stock'      && <ReporteBajoStock />}
            {reporteActivo === 'kardex'          && <ReporteKardex />}
            {reporteActivo === 'mas-vendidos'    && <ReporteMasVendidos      filtro={filtroPeriodo} />}
            {reporteActivo === 'rentabilidad'    && <ReporteRentabilidad     filtro={filtroPeriodo} />}
            {reporteActivo === 'cierre-diario'   && <ReporteCierreDiario />}
          </div>
        </section>
        )}

      </div>{/* fin zonaEstatica */}

    </div>
  )
}
