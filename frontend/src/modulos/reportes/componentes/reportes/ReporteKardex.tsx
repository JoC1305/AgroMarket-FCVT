import { useState, useMemo } from 'react'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts'
import { usePaginacion } from '../../../../hooks/usePaginacion'
import { Paginacion } from '../../../../componentes/comunes/Paginacion/Paginacion'
import type { MovimientoInventario, Producto } from '../../../../tipos/producto.tipos'
import type { Usuario } from '../../../../tipos/usuario.tipos'
import { TipoMovimiento } from '../../../../tipos/producto.tipos'
import { useColecciones } from '../../../../hooks/useColecciones'
import estilos from './Reporte.module.css'

const fmtF = (iso: string) =>
  new Intl.DateTimeFormat('es-EC', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date(iso))


const colorTipo: Record<TipoMovimiento, string> = {
  [TipoMovimiento.Compra]:     'color:#003d28;background:#e8f3ee',
  [TipoMovimiento.Venta]:      'color:#2c5f91;background:#e6eef8',
  [TipoMovimiento.Ajuste]:     'color:#9b5c05;background:var(--color-advertencia-fondo)',
  [TipoMovimiento.Devolucion]: 'color:var(--color-error);background:var(--color-error-fondo)',
}

export function ReporteKardex() {
  const { movimientos: movimientosData, productos: productosData, usuarios: usuariosData } = useColecciones(['movimientos', 'productos', 'usuarios'])
  const movimientos = movimientosData as unknown as MovimientoInventario[]
  const productos   = productosData   as Producto[]
  const usuarioMap  = Object.fromEntries(
    (usuariosData as unknown as Usuario[]).map(u => [String(u.id), u.nombre])
  )
  const prodMap = Object.fromEntries(productos.map(p => [p.id, p.nombre]))
  const [productoId, setProductoId] = useState<string>('todos')

  const filtrados = useMemo(() =>
    (productoId === 'todos'
      ? movimientos
      : movimientos.filter(m => m.productoId === productoId)
    ).sort((a, b) => new Date(a.fecha).getTime() - new Date(b.fecha).getTime()),
    [productoId, movimientos, productos, usuarioMap, prodMap]
  )

  // Gráfica: evolución del stock resultante en el tiempo
  const grafData = useMemo(() =>
    filtrados.slice(-20).map((m, i) => ({
      idx: i + 1,
      stock: m.stockResultante,
      tipo: m.tipo,
    })),
    [filtrados, movimientos, productos, usuarioMap, prodMap]
  )

  const paginacion = usePaginacion(
    [...filtrados].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()),
    10
  )

  return (
    <div className={estilos.reporte}>
      {/* Filtro por producto */}
      <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <label style={{ display: 'grid', gap: '4px', fontSize: '0.72rem', fontWeight: 900, textTransform: 'uppercase' }}>
          Filtrar por producto
          <select
            value={productoId}
            onChange={e => setProductoId(e.target.value)}
            style={{ minHeight: '36px', padding: '0 10px', border: '1px solid var(--color-borde-input)', borderRadius: 'var(--radio-sm)', font: 'inherit', fontSize: '0.82rem', background: 'var(--color-fondo-suave)' }}
          >
            <option value="todos">Todos los productos</option>
            {productos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </label>
      </div>

      {/* Gráfica: evolución del stock */}
      <div className={estilos.panelGrafica}>
        <h3>Evolución del stock{productoId !== 'todos' ? ` — ${prodMap[productoId] ?? productoId}` : ' (últimos 20 mov.)'}</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={grafData} margin={{ top: 5, right: 24, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#edf0f3" />
            <XAxis dataKey="idx" tick={{ fontSize: 10 }} label={{ value: 'Movimiento', position: 'insideBottom', offset: -2, fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} />
            <Tooltip formatter={(v) => `${v} unidades`} />
            <Line type="stepAfter" dataKey="stock" name="Stock resultante" stroke="#003d28" strokeWidth={2} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Tabla */}
      <div className={estilos.panelTabla}>
        <div className={estilos.tablaScroll}>
          <div className={estilos.tablaInterna}>
            <div className={`${estilos.fila} ${estilos.filaHead}`} style={{ gridTemplateColumns: '18% 28% 14% 10% 10% 10% 10%' }}>
              <span>Fecha</span><span>Producto</span>
              <span className={estilos.cen}>Tipo</span>
              <span className={estilos.cen}>Cant.</span>
              <span className={estilos.cen}>Stock ant.</span>
              <span className={estilos.cen}>Stock res.</span>
              <span>Usuario</span>
            </div>
            {paginacion.datosPagina.length === 0
              ? <p className={estilos.vacio}>Sin movimientos.</p>
              : paginacion.datosPagina.map(m => {
                  const estiloTipo = Object.fromEntries(
                    (colorTipo[m.tipo] ?? '').split(';').filter(Boolean)
                      .map(s => { const [k, v] = s.split(':'); return [k.trim(), v?.trim()] })
                  )
                  return (
                    <div key={m.id} className={estilos.fila} style={{ gridTemplateColumns: '18% 28% 14% 10% 10% 10% 10%' }}>
                      <span style={{ fontSize: '0.75rem' }}>{fmtF(m.fecha)}</span>
                      <span>{prodMap[m.productoId] ?? m.productoId}</span>
                      <div className={estilos.cen}>
                        <span style={{ padding: '3px 8px', borderRadius: 'var(--radio-pill)', fontSize: '0.68rem', fontWeight: 900, ...estiloTipo }}>
                          {m.tipo}
                        </span>
                      </div>
                      <strong className={estilos.cen}>{m.cantidad}</strong>
                      <span className={estilos.cen}>{m.stockAnterior}</span>
                      <strong className={estilos.cen}>{m.stockResultante}</strong>
                      <span style={{ fontSize: '0.75rem' }}>{m.usuarioId ? (usuarioMap[m.usuarioId] ?? m.usuarioId) : '—'}</span>
                    </div>
                  )
                })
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
