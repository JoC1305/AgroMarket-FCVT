import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import comprasData from '../mocks/compras.json'
import creditosData from '../mocks/creditos.json'
import productosData from '../mocks/productos.json'
import ventasData from '../mocks/ventas.json'

type MovementType = 'todos' | 'venta' | 'compra' | 'credito'
type Movement = {
  date: string
  timestamp: number
  type: 'Venta' | 'Compra' | 'Credito'
  product: string
}

type HistoryAction = {
  label: string
  onClick: () => void
}

type HomeOverviewProps = {
  inventoryLabel?: string
  inventoryHref?: string
  onInventoryClick?: () => void
  historyActions?: HistoryAction[]
  showInventoryButton?: boolean
  showHistoryMenu?: boolean
}

const productos = productosData
const ventas = ventasData
const compras = comprasData
const creditos = creditosData

const productById = new Map(productos.map((product) => [product.id, product]))

const getProductNames = (items: Array<{ productoId: string }>) =>
  items.map((item) => productById.get(item.productoId)?.nombre ?? item.productoId).join(' + ')

const lowStockProducts = productos
  .filter((product) => product.stockActual <= product.stockMinimo)
  .map((product) => ({
    name: product.nombre,
    current: product.stockActual,
    min: product.stockMinimo,
    unit: product.unidad,
    status: product.stockActual <= product.stockMinimo * 0.4 ? 'Critico' : 'Bajo',
  }))

const movements: Movement[] = [
  ...ventas.map((sale) => ({
    date: new Intl.DateTimeFormat('es-EC', { day: '2-digit', hour: '2-digit', minute: '2-digit', month: '2-digit' }).format(
      new Date(sale.fecha),
    ),
    timestamp: new Date(sale.fecha).getTime(),
    type: 'Venta' as const,
    product: getProductNames(sale.items),
  })),
  ...compras.map((purchase) => ({
    date: new Intl.DateTimeFormat('es-EC', { day: '2-digit', hour: '2-digit', minute: '2-digit', month: '2-digit' }).format(
      new Date(`${purchase.fechaCompra}T12:00:00`),
    ),
    timestamp: new Date(`${purchase.fechaCompra}T12:00:00`).getTime(),
    type: 'Compra' as const,
    product: getProductNames(purchase.items),
  })),
  ...creditos.map((credit) => ({
    date: new Intl.DateTimeFormat('es-EC', { day: '2-digit', hour: '2-digit', minute: '2-digit', month: '2-digit' }).format(
      new Date(`${credit.fechaApertura}T09:00:00`),
    ),
    timestamp: new Date(`${credit.fechaApertura}T09:00:00`).getTime(),
    type: 'Credito' as const,
    product: `Credito ${credit.id}`,
  })),
].sort((a, b) => b.timestamp - a.timestamp)

const getStockPercent = (current: number, min: number) => Math.min(100, Math.round((current / min) * 100))

function HomeOverview({
  inventoryLabel = 'Ver inventario',
  inventoryHref,
  onInventoryClick,
  historyActions = [],
  showInventoryButton = true,
  showHistoryMenu = true,
}: HomeOverviewProps) {
  const navigate = useNavigate()
  const [movementType, setMovementType] = useState<MovementType>('todos')
  const [historyOpen, setHistoryOpen] = useState(false)

  const movementsFiltrados = useMemo(
    () =>
      movements.filter((movement) => {
        if (movementType === 'todos') return true
        return movement.type.toLowerCase() === movementType
      }),
    [movementType],
  )

  const handleInventoryClick = () => {
    if (onInventoryClick) {
      onInventoryClick()
      return
    }

    if (inventoryHref) {
      navigate(inventoryHref)
    }
  }

  return (
    <section className="admin-dashboard-grid">
      <article className="dashboard-panel stock-panel" id="inventario">
        <div className="panel-heading">
          <h2>Productos con Bajo Stock</h2>
          {showInventoryButton ? (
            <button type="button" className="secondary-action-button" onClick={handleInventoryClick}>
              {inventoryLabel}
            </button>
          ) : null}
        </div>

        <div className="stock-table" role="table" aria-label="Productos con bajo stock">
          <div className="stock-table-header" role="row">
            <span role="columnheader">Producto</span>
            <span role="columnheader">Actual</span>
            <span role="columnheader">Nivel</span>
          </div>

          {lowStockProducts.map((product) => {
            const percent = getStockPercent(product.current, product.min)

            return (
              <div className="stock-table-row" role="row" key={product.name}>
                <strong role="cell">{product.name}</strong>
                <span role="cell">
                  {product.current} {product.unit}
                </span>
                <span role="cell">
                  {product.min} {product.unit}
                </span>
                <div className="stock-progress-cell" role="cell">
                  <div className="stock-progress" aria-label={`${percent}% del stock minimo`}>
                    <span style={{ width: `${percent}%` }} />
                  </div>
                  <em className={product.status === 'Critico' ? 'critical' : undefined}>{product.status}</em>
                </div>
              </div>
            )
          })}
        </div>
      </article>

      <article className="dashboard-panel movements-panel">
        <div className="panel-heading">
          <h2>Ultimos Movimientos</h2>
          <div className="panel-actions">
            <select
              className="movement-filter-select"
              value={movementType}
              onChange={(event) => setMovementType(event.target.value as MovementType)}
            >
              <option value="todos">Todos</option>
              <option value="venta">Venta</option>
              <option value="compra">Compra</option>
              <option value="credito">Credito</option>
            </select>

            {showHistoryMenu && historyActions.length > 0 ? (
              <div className="history-dropdown">
                <button type="button" className="export-button" onClick={() => setHistoryOpen((open) => !open)}>
                  Ver Historial
                </button>
                {historyOpen ? (
                  <div className="history-dropdown-menu">
                    {historyActions.map((action) => (
                      <button
                        key={action.label}
                        type="button"
                        onClick={() => {
                          action.onClick()
                          setHistoryOpen(false)
                        }}
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div className="movements-table" role="table" aria-label="Ultimos movimientos">
          <div className="movements-table-header" role="row">
            <span role="columnheader">Fecha del movimiento</span>
            <span role="columnheader">Tipo</span>
            <span role="columnheader">Producto</span>
          </div>

          {movementsFiltrados.map((movement) => (
            <div className="movements-table-row" role="row" key={`${movement.date}-${movement.product}`}>
              <span role="cell">{movement.date}</span>
              <strong className={`movement-type ${movement.type.toLowerCase()}`} role="cell">
                {movement.type}
              </strong>
              <span role="cell">{movement.product}</span>
            </div>
          ))}
        </div>
      </article>
    </section>
  )
}

export default HomeOverview