import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import type { Producto } from '../../../../tipos/producto.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'


export function ReporteBajoStock() {
  const { productos: productosData, categorias: categoriasData } = useColecciones(['productos', 'categorias'])
  const productos = productosData as Producto[]
  const catMap    = Object.fromEntries((categoriasData as { id: string; nombre: string }[]).map(c => [c.id, c.nombre]))
  const bajoStock = productos
    .filter(p => p.activo && p.stock <= p.stockMinimo)
    .sort((a, b) => (a.stock / a.stockMinimo) - (b.stock / b.stockMinimo))

  const grafData = bajoStock.slice(0, 8).map(p => ({
    nombre: p.nombre.slice(0, 20),
    actual: p.stock,
    minimo: p.stockMinimo,
  }))
  return (
    <div className={estilos.reporte}>
      {/* Gráfica */}
      <div className={estilos.panelGrafica}>
        <h3>Stock actual vs Stock mínimo</h3>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={grafData} layout="vertical" margin={{ left: 10, right: 30 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis type="number" tick={{ fontSize: 10 }} />
            <YAxis type="category" dataKey="nombre" tick={{ fontSize: 9 }} width={140} />
            <Tooltip />
            <Legend />
            <Bar dataKey="actual" name="Stock actual" fill="#ff715f" radius={[0, 4, 4, 0]} />
            <Bar dataKey="minimo" name="Stock mínimo" fill="#003d28" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '30% 20% 16% 16% 18%' }}>
              <span>Producto</span><span>Categoría</span>
              <span className={estilos.cen}>Stock actual</span>
              <span className={estilos.cen}>Stock mínimo</span>
              <span className={estilos.cen}>Diferencia</span>
            </div>
            {bajoStock.length === 0
              ? <p className={estilos.vacio}>No hay productos con bajo stock.</p>
              : bajoStock.map(p => {
                  const diferencia = p.stock - p.stockMinimo
                  return (
                    <div key={p.id} className={estilos.fila} style={{ gridTemplateColumns: '30% 20% 16% 16% 18%' }}>
                      <strong>{p.nombre}</strong>
                      <span>{catMap[p.idCategoria] ?? '—'}</span>
                      <span className={estilos.cen} style={{ color: p.stock === 0 ? 'var(--color-error)' : 'var(--color-advertencia)', fontWeight: 700 }}>{p.stock}</span>
                      <span className={estilos.cen}>{p.stockMinimo}</span>
                      <strong className={estilos.cen} style={{ color: 'var(--color-error)' }}>{diferencia}</strong>
                    </div>
                  )
                })
            }
          </div>
        </div>
      </div>
    </div>
  )
}
