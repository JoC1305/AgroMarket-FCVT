import AdminHeader from '../components/AdminHeader'
import AdminSidebar from '../components/AdminSidebar'
import HomeOverview from '../components/Home'
import { useNavigate } from 'react-router-dom'
import Icon, { type IconName } from '../components/Icon'
import comprasData from '../mocks/compras.json'
import creditosData from '../mocks/creditos.json'
import ventasData from '../mocks/ventas.json'


type MetricTone = 'green' | 'coral' | 'teal' | 'slate'
type Metric = {
  label: string
  title: string
  value: string
  icon: IconName
  tone: MetricTone
}

const currencyFormatter = new Intl.NumberFormat('en-US', {
  currency: 'USD',
  style: 'currency',
})

const ventas = ventasData
const compras = comprasData
const creditos = creditosData

const referenceDate = new Date(Math.max(...ventas.map((sale) => new Date(sale.fecha).getTime())))
const referenceDay = referenceDate.toISOString().slice(0, 10)

const isReferenceMonth = (dateValue: string) => {
  const date = new Date(dateValue)
  return date.getMonth() === referenceDate.getMonth() && date.getFullYear() === referenceDate.getFullYear()
}

const getSaleProfit = (sale: (typeof ventas)[number]) =>
  sale.items.reduce((total, item) => total + item.precioUnitario * item.cantidad, 0)

const metrics: Metric[] = [
  {
    label: 'Hoy',
    title: 'Ventas realizadas',
    value: currencyFormatter.format(
      ventas.filter((sale) => sale.fecha.startsWith(referenceDay)).reduce((total, sale) => total + sale.total, 0),
    ),
    icon: 'plus',
    tone: 'green',
  },
  {
    label: 'Mensual',
    title: 'Utilidades generadas',
    value: currencyFormatter.format(
      ventas.filter((sale) => isReferenceMonth(sale.fecha)).reduce((total, sale) => total + getSaleProfit(sale), 0),
    ),
    icon: 'sales',
    tone: 'teal',
  },
  {
    label: 'Pendientes',
    title: 'Creditos abiertos',
    value: currencyFormatter.format(creditos.reduce((total, credit) => total + credit.saldoPendiente, 0)),
    icon: 'alerts',
    tone: 'coral',
  },
  {
    label: 'Suministros',
    title: 'Compras realizadas',
    value: currencyFormatter.format(
      compras.filter((purchase) => isReferenceMonth(purchase.fechaCompra)).reduce((total, purchase) => total + purchase.total, 0),
    ),
    icon: 'inventory',
    tone: 'slate',
  },
]

function Home() {
  const navigate = useNavigate()

  return (
    <main className="admin-shell" id="inicio">
      <AdminSidebar activePage="inicio" />

      <section className="admin-main">
        <AdminHeader />

        <div className="admin-content">
          <section className="metric-grid" aria-label="Resumen administrativo">
            {metrics.map((metric) => (
              <article className={`metric-card metric-card-${metric.tone}`} key={metric.title}>
                <div className="metric-icon" aria-hidden="true">
                  <Icon name={metric.icon} />
                </div>
                <span>{metric.label}</span>
                <p>{metric.title}</p>
                <strong>{metric.value}</strong>
                {/* <small>{metric.detail}</small> */}
              </article>
            ))}
          </section>

            <HomeOverview
              inventoryHref="/admin/inventario"
              inventoryLabel="Ver inventario"
              historyActions={[
                { label: 'Ventas', onClick: () => navigate('/admin/ventas') },
                { label: 'Compras', onClick: () => navigate('/admin/compras') },
                { label: 'Creditos', onClick: () => navigate('/admin/creditos') },
              ]}
            />

        </div>
      </section>
    </main>
  )
}

export default Home
