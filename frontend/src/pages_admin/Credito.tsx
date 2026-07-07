import { useMemo, useState } from 'react'
import AdminHeader from '../components/AdminHeader'
import AdminSidebar from '../components/AdminSidebar'
import Icon from '../components/Icon'
import PeriodFilter, { type DateFilter } from '../components/PeriodFilter'
import clientesData from '../mocks/clientes.json'
import creditosData from '../mocks/creditos.json'
import productosData from '../mocks/productos.json'
import ventasData from '../mocks/ventas.json'

type Credito = {
  id: string
  cliente: string
  productos: string
  montoTotal: string
  saldo: string
  vencimiento: string
  estado: 'pagado' | 'pendiente' | 'vencido' | 'proximo'
}

type FiltroEstado = 'todos' | Credito['estado']
type FiltroPeriodo = DateFilter
type OrdenPor = 'nombre-asc' | 'nombre-desc' | 'monto-asc' | 'monto-desc' | 'saldo-asc' | 'saldo-desc'

const currencyFormatter = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  style: 'currency',
})

const clientes = clientesData
const creditos = creditosData
const productos = productosData
const ventas = ventasData
const clientById = new Map(clientes.map((client) => [client.id, client]))
const productById = new Map(productos.map((product) => [product.id, product]))
const saleById = new Map(ventas.map((sale) => [sale.id, sale]))

const normalizeCreditStatus = (estado: string): Credito['estado'] => {
  const raw = estado.toLowerCase()
  if (raw.includes('vencido')) return 'vencido'
  if (raw.includes('proximo') || raw.includes('próximo') || raw.includes('pendiente a vencer')) return 'proximo'
  if (raw.includes('pagado')) return 'pagado'
  return 'pendiente'
}

const creditosNormalizados = creditos.map((credit) => ({
  ...credit,
  estado: normalizeCreditStatus(credit.estado),
}))

const fechaReferencia = new Date(Math.max(...creditosNormalizados.map((credit) => new Date(`${credit.fechaVencimiento}T00:00:00`).getTime())))

const convertirFecha = (valor: string) => {
  const [dia, mes, anio] = valor.split('/').map(Number)
  return new Date(anio, mes - 1, dia)
}

const convertirMoneda = (valor: string) => Number(valor.replace(/[$,]/g, ''))

const isReferenceMonth = (dateValue: string) => {
  const date = new Date(`${dateValue}T00:00:00`)
  return date.getMonth() === fechaReferencia.getMonth() && date.getFullYear() === fechaReferencia.getFullYear()
}

const getCreditProducts = (saleId: string | null) => {
  if (!saleId) return 'Credito directo'

  const sale = saleById.get(saleId)
  if (!sale) return 'Venta no encontrada'

  return sale.items.map((item) => productById.get(item.productoId)?.nombre ?? item.productoId).join(', ')
}

const resumenCreditos = [
  {
    etiqueta: 'Creditos abiertos',
    valor: currencyFormatter.format(creditosNormalizados.reduce((total, credit) => total + credit.montoTotal, 0)),
    detail: `${creditosNormalizados.filter((credit) => credit.saldoPendiente > 0).length} creditos activos`,
    color: 'verde',
    icono: 'credits' as const,
  },
  {
    etiqueta: 'Creditos proximos a vencer',
    valor: String(creditosNormalizados.filter((credit) => credit.estado === 'proximo').length),
    color: 'amarillo',
    icono: 'alerts' as const,
  },
  {
    etiqueta: 'Creditos vencidos',
    valor: String(creditosNormalizados.filter((credit) => credit.estado === 'vencido').length),
    color: 'coral',
    icono: 'alerts' as const,
  },
  {
    etiqueta: 'Pagado este mes',
    valor: currencyFormatter.format(
      creditosNormalizados.reduce(
        (total, credit) =>
          total + credit.pagos.filter((payment) => isReferenceMonth(payment.fecha)).reduce((sum, payment) => sum + payment.monto, 0),
        0,
      ),
    ),
    color: 'gris',
    icono: 'sales' as const,
  },
]

const movimientosCreditos: Credito[] = creditosNormalizados.map((credit) => ({
  id: credit.id,
  cliente: clientById.get(credit.clienteId)?.nombre ?? credit.clienteId,
  productos: getCreditProducts(credit.ventaId),
  montoTotal: currencyFormatter.format(credit.montoTotal),
  saldo: currencyFormatter.format(credit.saldoPendiente),
  vencimiento: credit.fechaVencimiento.split('-').reverse().join('/'),
  estado: credit.estado,
}))

const obtenerEstadoLabel = (estado: Credito['estado']) => {
  if (estado === 'pagado') return 'Pagado'
  if (estado === 'vencido') return 'Vencido'
  if (estado === 'proximo') return 'Próximo a vencer'
  return 'Pendiente'
}

const aplicarFiltroPeriodo = (fecha: Date, periodo: FiltroPeriodo, desde: string, hasta: string) => {
  if (periodo === 'dia') {
    const referencia = new Date(`${desde}T00:00:00`)
    return fecha.toDateString() === referencia.toDateString()
  }

  if (periodo === 'semana') {
    const referencia = new Date(`${desde}T00:00:00`)
    const diaSemana = referencia.getDay()
    const inicioSemana = new Date(referencia)
    inicioSemana.setDate(referencia.getDate() - (diaSemana === 0 ? 6 : diaSemana - 1))
    const finSemana = new Date(inicioSemana)
    finSemana.setDate(inicioSemana.getDate() + 6)
    return fecha >= inicioSemana && fecha <= finSemana
  }

  if (periodo === 'mes') {
    const referencia = new Date(`${desde}T00:00:00`)
    return fecha.getMonth() === referencia.getMonth() && fecha.getFullYear() === referencia.getFullYear()
  }

  if (periodo === 'anio') {
    const referencia = new Date(`${desde}T00:00:00`)
    return fecha.getFullYear() === referencia.getFullYear()
  }

  if (periodo === 'rango') {
    const inicio = new Date(`${desde}T00:00:00`)
    const fin = new Date(`${hasta}T23:59:59`)
    return fecha >= inicio && fecha <= fin
  }

  return true
}

function getCurrentDateString() {
  return new Date().toISOString().slice(0, 10)
}

function Credito() {
  const [busqueda, setBusqueda] = useState('')
  const [estadoFiltro, setEstadoFiltro] = useState<FiltroEstado>('todos')
  const [periodoFiltro, setPeriodoFiltro] = useState<FiltroPeriodo>('mes')
  const [ordenPor, setOrdenPor] = useState<OrdenPor>('nombre-asc')
  const [desde, setDesde] = useState(getCurrentDateString())
  const [hasta, setHasta] = useState(getCurrentDateString())

  const limpiarFiltros = () => {
    setBusqueda('')
    setEstadoFiltro('todos')
    setPeriodoFiltro('mes')
    setOrdenPor('nombre-asc')
    setDesde(getCurrentDateString())
    setHasta(getCurrentDateString())
  }

  const creditosFiltrados = useMemo(() => {
    return movimientosCreditos
      .filter((credito) => {
        const texto = `${credito.id} ${credito.cliente}`.toLowerCase()
        const coincideBusqueda = !busqueda || texto.includes(busqueda.toLowerCase())
        const coincideEstado = estadoFiltro === 'todos' || credito.estado === estadoFiltro
        const fechaCredito = convertirFecha(credito.vencimiento)
        const coincidePeriodo = aplicarFiltroPeriodo(fechaCredito, periodoFiltro, desde, hasta)

        return coincideBusqueda && coincideEstado && coincidePeriodo
      })
      .sort((a, b) => {
        if (ordenPor === 'nombre-asc') return a.cliente.localeCompare(b.cliente)
        if (ordenPor === 'nombre-desc') return b.cliente.localeCompare(a.cliente)
        if (ordenPor === 'monto-asc') return convertirMoneda(a.montoTotal) - convertirMoneda(b.montoTotal)
        if (ordenPor === 'monto-desc') return convertirMoneda(b.montoTotal) - convertirMoneda(a.montoTotal)
        if (ordenPor === 'saldo-asc') return convertirMoneda(a.saldo) - convertirMoneda(b.saldo)
        if (ordenPor === 'saldo-desc') return convertirMoneda(b.saldo) - convertirMoneda(a.saldo)
        return 0
      })
  }, [busqueda, estadoFiltro, periodoFiltro, desde, hasta, ordenPor])

  return (
    <main className="admin-shell pantalla-creditos" id="creditos">
      <AdminSidebar activePage="creditos" />

      <section className="admin-main">
        <AdminHeader />

        <div className="admin-content">
          <div className="page-heading">
            <div>
              <p>Principal / Creditos</p>
              <h1>Administracion de Creditos</h1>
            </div>
          </div>

          <section className="metric-grid" aria-label="Resumen de creditos">
            {resumenCreditos.map((resumen) => (
              <article className={`metric-card metric-card-${resumen.color}`} key={resumen.etiqueta}>
                <div className="metric-icon" aria-hidden="true">
                  <Icon name={resumen.icono} />
                </div>
                <span>{resumen.etiqueta}</span>
                <strong>{resumen.valor}</strong>
                {resumen.detail ? <small>{resumen.detail}</small> : null}
              </article>
            ))}
          </section>

          <section className="panel-filtros" aria-label="Filtros de creditos">
            <label className="campo-filtro search-field">
              Buscar por ID o cliente
              <input
                type="search"
                value={busqueda}
                onChange={(event) => setBusqueda(event.target.value)}
                placeholder="ID o cliente"
                aria-label="Buscar por ID o cliente"
              />
            </label>

            <div className="campo-filtro period-filter-field">
              <PeriodFilter
                dateFilter={periodoFiltro}
                fromDate={desde}
                toDate={hasta}
                onDateFilterChange={(value) => setPeriodoFiltro(value)}
                onFromDateChange={(value) => setDesde(value)}
                onToDateChange={(value) => setHasta(value)}
              />
            </div>

            <label className="campo-filtro">
              Estado
              <select value={estadoFiltro} onChange={(event) => setEstadoFiltro(event.target.value as FiltroEstado)}>
                <option value="todos">Todos</option>
                <option value="pendiente">Pendiente</option>
                <option value="vencido">Vencido</option>
                <option value="pagado">Pagado</option>
                <option value="proximo">Próximo a vencer</option>
              </select>
            </label>

            <label className="campo-filtro">
              Ordenar
              <select value={ordenPor} onChange={(event) => setOrdenPor(event.target.value as OrdenPor)}>
                <option value="nombre-asc">Cliente A-Z</option>
                <option value="nombre-desc">Cliente Z-A</option>
                <option value="monto-asc">Monto menor-mayor</option>
                <option value="monto-desc">Monto mayor-menor</option>
                <option value="saldo-asc">Saldo menor-mayor</option>
                <option value="saldo-desc">Saldo mayor-menor</option>
              </select>
            </label>

            <div className="panel-filtros-actions">
              <button className="sales-export" type="button" onClick={limpiarFiltros}>
                Limpiar
              </button>
            </div>
          </section>

          <section className="seccion-movimientos" aria-label="Ultimos movimientos de creditos">
            <div className="panel-heading">
              <h2>Ultimos movimientos</h2>
            </div>

            <div className="tabla-creditos" role="table" aria-label="Tabla de creditos recientes">
              <div className="fila-creditos fila-encabezado">
                <span>ID</span>
                <span>Cliente</span>
                <span>Productos</span>
                <span>Monto</span>
                <span>Saldo</span>
                <span>Vencimiento</span>
                <span>Estado</span>
              </div>
              {creditosFiltrados.map((movimiento) => (
                <div className="fila-creditos" key={movimiento.id}>
                  <strong>{movimiento.id}</strong>
                  <span>{movimiento.cliente}</span>
                  <span>{movimiento.productos}</span>
                  <span>{movimiento.montoTotal}</span>
                  <span>{movimiento.saldo}</span>
                  <span>{movimiento.vencimiento}</span>
                  <span className={`estado-credito ${movimiento.estado}`}>{obtenerEstadoLabel(movimiento.estado)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </section>
    </main>
  )
}

export default Credito
