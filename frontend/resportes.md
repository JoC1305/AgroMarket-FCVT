# Módulo de Reportes - AgroMarket

## Objetivo

El módulo de Reportes tiene como finalidad proporcionar al administrador información financiera, comercial y de inventario para apoyar la toma de decisiones del AgroMarket.

Todos los reportes deben poder visualizarse desde la aplicación web y permitir su exportación a PDF y Excel.

---

# Consideraciones generales

## Filtros

Todos los reportes deben permitir, cuando aplique:

* Fecha inicial
* Fecha final
* Rango rápido

  * Hoy
  * Esta semana
  * Este mes
  * Este año
* Búsqueda por texto
* Exportar a PDF
* Exportar a Excel
* Imprimir

---

# Reportes a implementar

## 1. Reporte de Ventas

### Objetivo

Mostrar todas las ventas realizadas dentro de un período determinado.

### Información

* Número de factura
* Fecha
* Hora
* Cliente
* Vendedor
* Método de pago
* Tipo de venta (Contado / Crédito)
* Subtotal
* Descuento
* IVA
* Total

### Resumen

Al final del reporte mostrar:

* Número total de ventas
* Total vendido
* Promedio por venta
* Total por método de pago

---

## 2. Reporte de Ventas por Método de Pago

### Objetivo

Conocer cuánto dinero ingresó mediante cada forma de pago.

### Información

* Efectivo
* Transferencia
* Crédito

Para cada método mostrar:

* Número de ventas
* Total recaudado
* Porcentaje respecto al total

---

## 3. Reporte de Créditos

### Objetivo

Controlar todas las ventas realizadas a crédito.

### Información

Por cada crédito:

* Cliente
* Fecha
* Monto original
* Total abonado
* Saldo pendiente
* Estado

Estados:

* Pendiente
* Parcialmente pagado
* Pagado

### Resumen

Mostrar:

* Créditos activos
* Total pendiente por cobrar
* Total recuperado mediante abonos

---

## 4. Reporte de Abonos

### Objetivo

Mostrar todos los pagos realizados por clientes a sus créditos.

### Información

* Fecha
* Cliente
* Crédito asociado
* Valor abonado
* Usuario que registró el pago

### Resumen

* Total de abonos
* Monto total recuperado

---

## 5. Estado de Ingresos y Gastos

### Objetivo

Determinar la utilidad del negocio durante un período.

### Ingresos

* Ventas de contado
* Cobro de créditos

### Gastos

* Compras a proveedores
* Gastos operativos
* Otros gastos registrados

### Resultado

Mostrar:

Ingresos Totales

(-) Gastos Totales

(=) Utilidad o Pérdida

Este reporte es el principal reporte financiero del sistema.

---

## 6. Flujo de Caja

### Objetivo

Mostrar el movimiento real del dinero.

### Información

Entradas

* Ventas en efectivo
* Transferencias
* Cobro de créditos

Salidas

* Compras
* Gastos

### Resultado

* Total entradas
* Total salidas
* Saldo final

---

## 7. Reporte de Inventario

### Objetivo

Mostrar el estado actual del inventario.

### Información

* Código
* Código de barras
* Producto
* Categoría
* Stock actual
* Stock mínimo
* Precio compra
* Precio venta
* Valor del inventario (Stock × Precio compra)

### Resumen

* Productos registrados
* Valor total del inventario

---

## 8. Reporte de Productos con Bajo Stock

### Objetivo

Identificar productos que necesitan ser repuestos.

### Información

Mostrar únicamente productos cuyo:

Stock actual <= Stock mínimo

Columnas:

* Producto
* Categoría
* Stock actual
* Stock mínimo
* Diferencia

---

## 9. Kardex de Inventario

### Objetivo

Consultar el historial de movimientos de un producto.

### Información

Para cada movimiento:

* Fecha
* Producto
* Tipo de movimiento

Tipos:

* Compra
* Venta
* Ajuste
* Devolución

Además:

* Cantidad
* Stock anterior
* Stock resultante
* Usuario

Este reporte debe poder filtrarse por producto.

---

## 10. Reporte de Productos Más Vendidos

### Objetivo

Conocer cuáles son los productos con mayor rotación.

### Información

* Producto
* Cantidad vendida
* Total generado
* Porcentaje de participación

Orden descendente por cantidad vendida.

---

## 11. Reporte de Rentabilidad por Producto

### Objetivo

Determinar qué productos generan mayor utilidad.

### Información

Para cada producto:

* Precio compra
* Precio venta
* Cantidad vendida
* Ingreso generado
* Costo total
* Ganancia total

Ordenar por mayor utilidad.

---

## 12. Cierre Diario de Caja

### Objetivo

Facilitar el cierre contable diario.

### Información

* Fecha
* Ventas en efectivo
* Ventas por transferencia
* Ventas a crédito
* Cobro de créditos
* Total ingresos
* Total egresos
* Saldo esperado en caja

Este reporte será utilizado para verificar el dinero disponible al finalizar la jornada.

---

# Dashboard de Reportes

La página principal del módulo debe mostrar tarjetas con indicadores rápidos:

* Ventas del día
* Ventas del mes
* Ingresos del mes
* Gastos del mes
* Utilidad del mes
* Créditos pendientes
* Total por cobrar
* Productos con bajo stock
* Valor total del inventario

También debe incluir gráficos como:

* Ventas por día
* Ventas por método de pago
* Productos más vendidos
* Ingresos vs Gastos
* Evolución mensual de ventas

---

# Requisitos de UI

Cada reporte debe seguir la misma estructura:

1. Título del reporte.
2. Filtros superiores.
3. Tarjetas de resumen (KPIs).
4. Tabla de datos.
5. Gráficos (cuando aplique).
6. Botones de Exportar PDF, Exportar Excel e Imprimir.

---

# Consideraciones técnicas

* Todos los cálculos deben realizarse en el backend.
* El frontend únicamente consumirá los datos mediante la API.
* Todos los reportes deben soportar paginación cuando la cantidad de registros sea grande.
* Los filtros deben aplicarse desde el backend.
* Los reportes deben ser compatibles con futuras versiones móvil y escritorio.
* Los datos financieros deben obtenerse de las entidades de Ventas, Compras, Créditos, Abonos, Gastos e Inventario.
* El acceso al módulo de reportes estará restringido únicamente al rol Administrador.
