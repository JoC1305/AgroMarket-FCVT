import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../components/VendedorHeader'
import Icon from '../components/Icon'
import Sidebar from '../components/VendedorSidebar'
import categoriasData from '../mocks/categorias.json'
import productosData from '../mocks/productos.json'
import '../styles/seller.css'

type Category = {
  id: string
  nombre: string
  estado: string
}

type Product = {
  id: string
  sku: string
  codigoBarras: string
  nombre: string
  categoriaId: string
  descripcion: string
  unidad: string
  stockActual: number
  stockMinimo: number
  precioCompra: number
  precioVenta: number
  proveedorId: string
  fechaVencimiento: string | null
  estado: 'alto' | 'medio' | 'bajo'
}

type InventoryProduct = Product & {
  categoryName: string
}

const categories: Category[] = categoriasData
const products: InventoryProduct[] = productosData.map((product) => ({
  ...product,
  categoryName: categories.find((category) => category.id === product.categoriaId)?.nombre ?? 'Sin categoria',
  estado: product.estado as Product['estado'],
})) as InventoryProduct[]

const currencyFormatter = new Intl.NumberFormat('es-EC', {
  currency: 'USD',
  style: 'currency',
})

function formatCurrency(value: number) {
  return currencyFormatter.format(value)
}

function useProductFilter(search: string, selectedCategory: string) {
  return useMemo(() => {
    const normalizedQuery = search.trim().toLowerCase()

    return products.filter((product) => {
      const matchesCategory = selectedCategory === 'todas' || product.categoriaId === selectedCategory
      const matchesSearch =
        !normalizedQuery ||
        product.nombre.toLowerCase().includes(normalizedQuery) ||
        product.sku.toLowerCase().includes(normalizedQuery) ||
        product.codigoBarras.includes(normalizedQuery) ||
        product.categoryName.toLowerCase().includes(normalizedQuery)

      return matchesCategory && matchesSearch
    })
  }, [search, selectedCategory])
}

function Inventario() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('todas')

  const filteredProducts = useProductFilter(searchTerm, selectedCategory)
  const lowStockCount = filteredProducts.filter((product) => product.stockActual <= product.stockMinimo).length

  const exportCsv = () => {
    const rows = [
      ['SKU', 'Producto', 'Categoria', 'Stock actual', 'Stock minimo', 'Precio venta', 'Estado'],
      ...filteredProducts.map((product) => [
        product.sku,
        product.nombre,
        product.categoryName,
        String(product.stockActual),
        String(product.stockMinimo),
        formatCurrency(product.precioVenta),
        product.estado,
      ]),
    ]

    const csvContent = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(',')).join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'inventario.csv')
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const statusLabel = (status: Product['estado']) => {
    if (status === 'alto') return 'Alto'
    if (status === 'medio') return 'Medio'
    return 'Bajo'
  }

  return (
    <main className="seller-home" id="productos">
      <Sidebar activeHref="/productos" userName="Vendedor" userDetail="Junio 15, 2026" />

      <section className="workspace">
        <Header
          eyebrow="Inventario"
          title="Control de productos"
          searchLabel="Buscar productos en inventario"
          onScan={() => navigate('/escanear')}
          onNewSale={() => navigate('/ventas')}
        />

        <section className="inventory-toolbar" aria-label="Filtros de inventario">
          <label className="inventory-search">
            <Icon name="search" />
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Buscar producto, SKU o categoria"
              aria-label="Buscar en inventario"
            />
          </label>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            aria-label="Filtrar por categoria"
          >
            <option value="todas">Todas las categorias</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.nombre}
              </option>
            ))}
          </select>

          <button className="secondary-action-button" type="button" onClick={exportCsv}>
            <Icon name="download" />
            Exportar
          </button>

          <button className="inventory-add-button" type="button">
            <Icon name="plus" />
            Nuevo producto
          </button>
        </section>

        <section className="inventory-summary-row">
          <div className="inventory-summary-card">
            <div className="summary-card-icon">
              <Icon name="product" />
            </div>
            <div>
              <strong>{filteredProducts.length}</strong>
              <span>Productos</span>
            </div>
          </div>

          <div className="inventory-summary-card">
            <div className="summary-card-icon">
              <Icon name="alerts" />
            </div>
            <div>
              <strong>{lowStockCount}</strong>
              <span>Stock bajo</span>
            </div>
          </div>
        </section>

        {filteredProducts.length > 0 ? (
          <section className="product-card-grid" aria-label="Tarjetas de productos">
            {filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-card-header">
                  <div className="product-card-title">
                    <div className="product-card-icon">
                      <Icon name="product" />
                    </div>
                    <div>
                      <span className="eyebrow">SKU {product.sku}</span>
                      <h3>{product.nombre}</h3>
                      <p>{product.categoryName}</p>
                    </div>
                  </div>
                  <span className={`product-status ${product.estado}`}>{statusLabel(product.estado)}</span>
                </div>

                <div className="product-card-meta">
                  <div>
                    <span>Stock</span>
                    <strong>
                      {product.stockActual}/{product.stockMinimo}
                    </strong>
                  </div>
                  <div>
                    <span>Precio venta</span>
                    <strong>{formatCurrency(product.precioVenta)}</strong>
                  </div>
                  <div>
                    <span>Unidad</span>
                    <strong>{product.unidad}</strong>
                  </div>
                </div>

                <div className="product-card-footer">
                  <p>{product.descripcion}</p>
                  <button className="button secondary" type="button">
                    Ver
                  </button>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <p className="empty-state">No se encontraron productos para esos filtros.</p>
        )}
      </section>
    </main>
  )
}

export default Inventario
