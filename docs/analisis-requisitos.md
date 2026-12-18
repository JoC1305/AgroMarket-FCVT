# Análisis de requisitos — Software de inventario y contabilidad AgroMarket FCVT

Proyecto de vinculación con la sociedad (ULEAM, periodo 2026-2).
Este documento retoma lo levantado por el equipo anterior (pantallas prototipadas y documento de casos de uso)
y lo deja alineado con lo que quedó implementado en la API (.NET) y en el frontend (React).

## 1. Contexto

AgroMarket FCVT es el punto de venta de la Facultad de Ciencias Veterinarias y Tecnológicas: vende productos de la finca
de la universidad (lácteos, productos agrícolas) y productos de consumo (bebidas, snacks, postres) a la comunidad universitaria.
Antes del sistema, las ventas, las compras a proveedores, el fiado a clientes y el control de existencias se llevaban a mano,
lo que dificultaba saber cuánto se vendió, cuánto se debe y qué productos están por agotarse.

## 2. Información recogida

| Fuente | Qué aportó |
|---|---|
| Prototipos de pantallas del equipo anterior (Stitch) | Flujo de venta con escáner de códigos, listados de inventario, compras, créditos, clientes, proveedores y el dashboard de reportes. |
| Documento de casos de uso (`docs/casos-de-uso.md`) | 14 casos de uso del Administrador y 11 del Vendedor con sus flujos principales y alternativos. |
| Código existente del repositorio | Entidades de dominio (ventas, compras, inventario, créditos, contabilidad), estructura en capas del backend y pantallas del frontend con datos de prueba. |

## 3. Requisitos funcionales por módulo

### Ventas
- RF-01 Registrar ventas al contado (efectivo, tarjeta de débito, transferencia, otro) o a crédito.
- RF-02 Buscar productos por nombre o código de barras y agregarlos con lector de códigos o cámara.
- RF-03 Validar el stock disponible y descontarlo al confirmar la venta.
- RF-04 Una venta a crédito exige un cliente registrado y no bloqueado; abre automáticamente el crédito del cliente.
- RF-05 Editar una venta (con restricciones) y cancelarla devolviendo el stock al inventario.
- RF-06 Generar un número de factura por venta.

### Compras
- RF-07 Registrar compras a proveedores activos, incluso de productos que todavía no existen en el inventario.
- RF-08 Manejar el estado de la compra: Pendiente, Entregado o Cancelado.
- RF-09 Sumar al stock solo cuando la compra se marca como entregada; revertirlo si una compra entregada se cancela.

### Inventario
- RF-10 Registrar, editar y desactivar productos con código de barras único, precios de compra y venta, stock y stock mínimo.
- RF-11 Ajustar existencias dejando registro en el kardex.
- RF-12 Alertar los productos con stock en o bajo el mínimo.

### Créditos
- RF-13 Consultar créditos con su saldo pendiente, fecha de vencimiento e historial de pagos.
- RF-14 Registrar abonos o el pago total; el monto no puede superar el saldo.
- RF-15 Marcar como vencidos los créditos cuya fecha límite pasó sin pagarse.

### Clientes, proveedores y usuarios
- RF-16 Registrar y editar clientes (cédula única); el administrador puede bloquearlos para que no compren a crédito.
- RF-17 Registrar, editar, activar o desactivar proveedores (RUC único, suministros que maneja).
- RF-18 Gestionar usuarios del sistema con rol Administrador o Vendedor; activar o desactivar su acceso.

### Reportes y contabilidad
- RF-19 Dashboard con ingresos, egresos, utilidades del mes, valor del inventario y saldo por cobrar.
- RF-20 Reportes de ventas, ventas por método de pago, créditos, abonos, ingresos y gastos, flujo de caja, inventario,
  bajo stock, kardex, productos más vendidos, rentabilidad y cierre diario, filtrables por período.
- RF-21 Exportar los reportes (Excel/CSV) e imprimirlos o guardarlos en PDF.
- RF-22 Registrar gastos operativos para los reportes financieros.
- RF-23 Generar asientos contables automáticos (ventas, compras recibidas, abonos de crédito y gastos) sobre un plan de cuentas básico.

## 4. Requisitos no funcionales

| Código | Requisito | Cómo se cumple |
|---|---|---|
| RNF-01 | Seguridad de acceso | Inicio de sesión con JWT; contraseñas guardadas con hash PBKDF2 (nunca en texto plano). |
| RNF-02 | Control por roles | Cada endpoint de la API valida el rol (`[Authorize(Roles = ...)]`) y el frontend oculta las acciones no permitidas. |
| RNF-03 | Integridad de los datos | PostgreSQL con migraciones de EF Core; reglas de negocio en el dominio (stock no negativo, transiciones de estado válidas). |
| RNF-04 | Trazabilidad | Kardex de movimientos de inventario y asientos contables por cada operación. |
| RNF-05 | Mantenibilidad | Arquitectura en capas (Dominio, Aplicación, Infraestructura, API) con CQRS y pruebas unitarias. |
| RNF-06 | Usabilidad | Interfaz en español, mensajes de error claros devueltos por la API, diseño adaptado a la caja (escáner). |

## 5. Roles del sistema y alcance

| Módulo | Administrador | Vendedor |
|---|---|---|
| Inicio / dashboard | Indicadores completos, incluidas las utilidades | Indicadores de ventas, créditos y compras |
| Ventas | Registrar, editar, cancelar, cambiar la fecha | Registrar y editar (no cancela ni cambia la fecha) |
| Inventario | Crear, editar, ajustar y desactivar productos | Ver, crear y editar; no desactiva |
| Compras | Registrar, editar pendientes, cambiar estado, cancelar | Registrar y cambiar estado (marcar entregada) |
| Créditos | Consultar y registrar pagos; abrir créditos manuales | Consultar y registrar pagos |
| Clientes | Crear, editar, bloquear y eliminar | Buscar, crear y editar |
| Proveedores | Crear, editar, activar/desactivar y eliminar | Crear y editar |
| Usuarios | Gestión completa | Sin acceso |
| Gastos y reportes | Acceso completo, exportar e imprimir | Sin acceso |

Restricciones adicionales acordadas:
- No se eliminan registros con historial: una venta se **cancela**, un producto se **desactiva**, un proveedor o cliente con movimientos se desactiva o bloquea.
- Siempre debe existir al menos un administrador activo; un usuario no puede eliminarse a sí mismo.
- Una venta a crédito con abonos ya no se puede editar ni cancelar.

## 6. Alcance de esta etapa

Incluido: todos los módulos anteriores conectados de punta a punta (API + base de datos + pantallas),
con los datos de prueba reemplazados por datos reales.

Fuera de alcance por ahora (posibles mejoras para el siguiente grupo):
- Facturación electrónica ante el SRI.
- Pedidos a proveedores como módulo propio (la entidad `Pedido` existe en la API, pero no tiene pantalla).
- Registro del usuario que hace cada movimiento de inventario en el kardex.
- Despliegue en un servidor de producción.
