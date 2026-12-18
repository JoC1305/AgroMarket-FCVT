# Casos de uso — AgroMarket FCVT

Documento elaborado por el equipo anterior del proyecto (*casos de uso - agromarket.docx*), pasado a Markdown para tenerlo junto al código.
Contiene **14 casos de uso del Administrador** y **11 del Vendedor**, cada uno con su flujo principal y sus flujos alternativos.
Para distinguirlos, aquí los del vendedor se numeran **CUV-01 a CUV-11** (el propio documento ya los referencia así, por ejemplo CUV-03).

Cada caso termina con la fila **Implementación**, que indica dónde quedó en la API y en las pantallas.

## Índice

| Administrador | Vendedor |
|---|---|
| CU-01 Iniciar sesión | CUV-01 Iniciar sesión |
| CU-02 Ver Dashboard | CUV-02 Registrar Venta |
| CU-03 Gestionar Usuarios | CUV-03 Buscar Producto |
| CU-04 Gestionar Inventario | CUV-04 Agregar Productos a la Venta |
| CU-05 Gestionar Ventas | CUV-05 Escanear Código de Barras |
| CU-06 Gestionar Compras | CUV-06 Ver Inventario |
| CU-07 Cambiar el estado de compra | CUV-07 Buscar Cliente |
| CU-08 Gestionar Proveedores | CUV-08 Registrar Cliente |
| CU-09 Gestionar clientes | CUV-09 Registrar Pago de Crédito |
| CU-10 Gestionar Créditos | CUV-10 Editar Venta (con restricciones) |
| CU-11 Registrar pago de crédito | CUV-11 Editar Producto (con restricciones) |
| CU-12 Ver reportes |  |
| CU-13 Exportar Reportes |  |
| CU-14 Imprimir Reportes |  |

## Casos de uso del Administrador

### CU-01 — Iniciar sesión

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Permitir el acceso al sistema mediante credenciales válidas. |
| Precondiciones | El administrador debe estar registrado y activo. |
| Flujo principal | 1. El administrador ingresa usuario y contraseña.<br>2. El sistema valida las credenciales.<br>3. El sistema inicia la sesión.<br>4. Se muestra el Dashboard. |
| Flujos alternativos | 2.1 Credenciales incorrectas. El sistema muestra un mensaje de error.<br>2.2 Usuario inactivo. El sistema deniega el acceso. |
| Postcondiciones | Sesión iniciada correctamente |
| **Implementación** | `POST /api/auth/login` (JWT) · pantalla Inicio de sesión. Credenciales incorrectas y usuario inactivo devuelven 401 con su mensaje. |

### CU-02 — Ver Dashboard

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Visualizar un resumen del estado del negocio. |
| Precondiciones | El usuario debe haber iniciado sesión. |
| Flujo principal | 1. El administrador accede al Dashboard.<br>2. El sistema muestra indicadores de ventas, inventario, compras, créditos y alertas. |
| Flujos alternativos | 2.1 No existen datos registrados; el sistema muestra valores en cero. |
| Postcondiciones | Información visualizada. |
| **Implementación** | Pantalla Inicio y Dashboard de reportes con datos reales de ventas, compras, créditos e inventario (valores en cero si no hay datos). |

### CU-03 — Gestionar Usuarios

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Administrar los usuarios del sistema. |
| Precondiciones | Haber iniciado sesión. |
| Flujo principal | 1. Visualizar lista de usuarios.<br>2. Crear, editar o eliminar un usuario.<br>3. Guardar cambios. |
| Flujos alternativos | 2.1. Datos inválidos o usuario duplicado. |
| Postcondiciones | Usuarios actualizados. |
| **Implementación** | `/api/usuarios` (solo administrador) · pantallas Usuarios y Nuevo usuario. Valida correo duplicado y no permite quitar al último administrador. |

### CU-04 — Gestionar Inventario

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Administrar los productos y el stock del inventario. |
| Precondiciones | Haber iniciado sesión. |
| Flujo principal | 1. Consultar productos.<br>2. Registrar, editar o eliminar productos.<br>3. Actualizar existencias. |
| Flujos alternativos | 2.1. Stock inválido o producto duplicado |
| Postcondiciones | Inventario actualizado. |
| **Implementación** | `/api/productos`, `/api/productos/{id}/ajustes-stock`, `/api/categorias` · pantallas Inventario y Formulario de producto. Código de barras único. |

### CU-05 — Gestionar Ventas

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Registrar ventas de productos al contado o a crédito. |
| Precondiciones | Existencia de productos con stock disponible. |
| Flujo principal | 1. Agregar productos<br>2. Registrar método de pago.<br>3. Confirmar venta.<br>4. Actualizar inventario |
| Flujos alternativos | 2.1. Método de pago crédito.<br>2.2. Registrar el cliente asociado al crédito. |
| Postcondiciones | Venta registrada y stock actualizado. |
| **Implementación** | `/api/ventas` · Nueva venta. Una venta a crédito exige cliente registrado y abre su crédito automáticamente (plazo de 30 días). |

### CU-06 — Gestionar Compras

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Registrar y administrar las compras realizadas a proveedores. |
| Precondiciones | Existencia de proveedores registrados. |
| Flujo principal | 1. Seleccionar proveedor.<br>2. Registrar productos comprados.<br>3. Confirmar compra.<br>4. Guardar compra con estado inicial. |
| Flujos alternativos | - Proveedor inexistente.<br>3.1. Información incompleta. |
| Postcondiciones | Compra registrada |
| **Implementación** | `/api/compras` · Registrar compra a un proveedor activo; queda en estado Pendiente. |

### CU-07 — Cambiar el estado de compra

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Actualizar el estado de una compra. |
| Precondiciones | Debe existir una compra registrada. |
| Flujo principal | 1. Seleccionar compra.<br>2. Elegir nuevo estado.<br>3. Confirmar cambio. |
| Flujos alternativos | - Estado invalido o transacción no permitida. |
| Postcondiciones | Estado de compra actualizado. |
| **Implementación** | `PATCH /api/compras/{id}/estado` · Pendiente → Entregado (suma stock y registra el asiento) o Cancelado; Entregado → Cancelado (revierte el stock). Otras transiciones se rechazan. |

### CU-08 — Gestionar Proveedores

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Administrar la información de los proveedores. |
| Precondiciones | Haber iniciado sesión. |
| Flujo principal | 1. Consultar proveedores.<br>2. Crear, editar o eliminar proveedor.<br>3. Guardar cambios. |
| Flujos alternativos | - Proveedor duplicado o datos invalidados. |
| Postcondiciones | Proveedores actualizados. |
| **Implementación** | `/api/proveedores` · pantallas Proveedores y Nuevo proveedor. RUC único; un proveedor con compras se desactiva en lugar de eliminarse. |

### CU-09 — Gestionar clientes

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Administrar los datos de los clientes. |
| Precondiciones | Haber iniciado sesión. |
| Flujo principal | 1. Consultar clientes.<br>2. Editar o eliminar cliente.<br>3. Guardar los cambios. |
| Flujos alternativos | - Clientes duplicados o datos invalidios.<br>- Si el cliente a eliminar tiene deuda pendiente se bloquea la acción. |
| Postcondiciones | Clientes actualizados. |
| **Implementación** | `/api/clientes` · pantallas Clientes y Nuevo cliente. Cédula única; no se elimina un cliente con ventas o créditos; bloquear/desbloquear solo el administrador. |

### CU-10 — Gestionar Créditos

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Consultar y administrar los créditos pendientes de los clientes. |
| Precondiciones | Deben existir ventas registradas a crédito. |
| Flujo principal | 1. Consultar créditos.<br>2. Visualizar saldo pendiente.<br>3. Consultar historial de pagos. |
| Flujos alternativos | - No hay créditos registrados. |
| Postcondiciones | Información de créditos consultada. |
| **Implementación** | `GET /api/creditos` · pantalla Créditos: saldo, historial de pagos y créditos vencidos. |

### CU-11 — Registrar pago de crédito

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Registrar un abono o el pago total de un crédito. |
| Precondiciones | Debe existir un crédito pendiente. |
| Flujo principal | 1. Seleccionar crédito.<br>2. Ingresar monto de pago.<br>3. Confirmar registro.<br>4. Actualizar saldo pendiente |
| Flujos alternativos | 2.1. Monto mayor a la deuda. |
| Postcondiciones | Pago registrado y saldo actualizado. |
| **Implementación** | `POST /api/creditos/{id}/pagos` · rechaza abonos mayores al saldo pendiente. |

### CU-12 — Ver reportes

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Consultar los reportes del sistema. |
| Precondiciones | Existencia de información registrada. |
| Flujo principal | 1. Seleccionar tipo de reporte.<br>2. Definir filtros.<br>3. Generar reportes.<br>4. Visualizar resultados. |
| Flujos alternativos | - No hay datos para los filtros seleccionados<br>- No existen datos para los filtro seleccionados |
| Postcondiciones | Reporte generado. |
| **Implementación** | Dashboard de reportes: ventas, método de pago, créditos, abonos, ingresos y gastos, flujo de caja, inventario, bajo stock, kardex, más vendidos, rentabilidad y cierre diario, con filtro por período. |

### CU-13 — Exportar Reportes

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Exportar un reporte generado a un archivo. |
| Precondiciones | Debe existir un reporte generado. |
| Flujo principal | 1. Seleccionar formato de exportación (PDF o Excel).<br>2. El sistema genera el archivo.<br>3. El archivo se descarga. |
| Flujos alternativos | 2.1. Error durante la generación del archivo. |
| Postcondiciones | Reporte exportado correctamente. |
| **Implementación** | Botón *Excel* del reporte: descarga un CSV con todas las filas (no solo la página visible). |

### CU-14 — Imprimir Reportes

| Campo | Descripción |
|---|---|
| Actor | Administrador |
| Objetivo | Imprimir un reporte generado. |
| Precondiciones | Debe existir un reporte generado. |
| Flujo principal | 1. Seleccionar la opción imprimir.<br>2. Elegir impresora.<br>3. Confirmar impresión.<br>4. El sistema envía el reporte a impresión. |
| Flujos alternativos | - No existe impresora disponible o se produce un error de impresión. |
| Postcondiciones | Reporte enviado a impresión. |
| **Implementación** | Botones *Imprimir* y *PDF*: diálogo de impresión del navegador (opción "Guardar como PDF"), sin el menú ni los filtros. |

## Casos de uso del Vendedor

### CUV-01 — Iniciar sesión

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Permitir que el vendedor acceda al sistema mediante credenciales válidas. |
| Precondiciones | El vendedor debe estar registrado y active. |
| Flujo principal | 1. El vendedor ingresa usuario y contraseña.<br>2. El sistema valida las credenciales.<br>3. El sistema inicia la sesión.<br>4. Se muestra la pantalla principal de ventas. |
| Flujos alternativos | 2.1. Credenciales incorrectas.<br>2.2. Usuario inactive. |
| Postcondiciones | Sesión iniciada correctamente. |
| **Implementación** | `POST /api/auth/login` · el menú y los permisos se adaptan al rol Vendedor. |

### CUV-02 — Registrar Venta

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Registrar una venta al contado o a crédito. |
| Precondiciones | El vendedor debe haber iniciado sesión y existir productos disponibles en inventario. |
| Flujo principal | 1. El vendedor inicia una nueva venta.<br>2. El sistema incluye la búsqueda de productos (CUV-03).<br>3. El sistema incluye el agregado de productos (CUV-04).<br>4. El sistema incluye la búsqueda del cliente (CUV-07).<br>5. El vendedor selecciona el método de pago.<br>6. El sistema calcula el total.<br>7. El vendedor confirma la venta.<br>8. El sistema registra la venta y actualiza el inventario. |
| Flujos alternativos | 2.1 El vendedor utiliza el escáner de código de barras (CUV-05).<br>7.1 Stock insuficiente.<br>7.2 Cliente no encontrado. |
| Postcondiciones | Venta registrada, inventario actualizado y, si corresponde, crédito generado. |
| **Implementación** | `POST /api/ventas` · Nueva venta al contado o a crédito; el backend valida el stock. |

### CUV-03 — Buscar Producto

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Localizar un producto para agregarlo a una venta u obtener información de este. |
| Precondiciones | Haber iniciado una venta. |
| Flujo principal | 1. Ingresar nombre, código o categoría.<br>2. El sistema muestra los productos coincidentes.<br>3. El vendedor selecciona el producto. |
| Flujos alternativos | 2.1. No existen productos que coincidan con la búsqueda. |
| Postcondiciones | Producto seleccionado para la venta. |
| **Implementación** | Buscador de productos por nombre o código en Nueva venta. |

### CUV-04 — Agregar Productos a la Venta

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Incorporar uno o varios productos a la venta actual. |
| Precondiciones | Debe existir una venta en proceso y un producto seleccionado. |
| Flujo principal | 1. Seleccionar producto.<br>2. Indicar cantidad.<br>3. El sistema valida el stock.<br>4. El producto se agrega al detalle de la venta.<br>5. El sistema calcula el total. |
| Flujos alternativos | - Cantidad superior al stock disponible. |
| Postcondiciones | Producto agregado correctamente a la venta. |
| **Implementación** | Carrito de la venta con cantidades, subtotales y total. |

### CUV-05 — Escanear Código de Barras

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Agregar productos a la venta mediante un lector de código de barras. |
| Precondiciones | Debe existir una venta en proceso y el lector debe estar disponible. |
| Flujo principal | 1. El vendedor escanea el código.<br>2. El sistema identifica el producto.<br>3. El sistema agrega automáticamente el producto a la venta. |
| Flujos alternativos | 2.1. Código no reconocido.<br>2.2. Producto inexistente. |
| Postcondiciones | Producto agregado a la venta. |
| **Implementación** | Escáner con la cámara (Quagga2) en Nueva venta. |

### CUV-06 — Ver Inventario

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Consultar la disponibilidad de productos en inventario. |
| Precondiciones | Haber iniciado sesión. |
| Flujo principal | 1. Acceder al inventario.<br>2. El sistema muestra productos y existencias disponibles. |
| Flujos alternativos | No existen productos registrados. |
| Postcondiciones | Inventario consultado. |
| **Implementación** | `GET /api/productos` · pantalla Inventario (vista de vendedor). |

### CUV-07 — Buscar Cliente

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Buscar un cliente para asociarlo a una venta. |
| Precondiciones | Debe existir una venta en proceso. |
| Flujo principal | 1. Ingresar identificación o nombre.<br>2. El sistema muestra los clientes encontrados.<br>3. Seleccionar el cliente. |
| Flujos alternativos | - Cliente no encontrado. |
| Postcondiciones | Obtener información del cliente. |
| **Implementación** | `GET /api/clientes?busqueda=` · selector de cliente en Nueva venta. |

### CUV-08 — Registrar Cliente

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Registrar un nuevo cliente cuando este quiera hacer una compra a crédito |
| Precondiciones | Haber iniciado sesión. |
| Flujo principal | 1. Ingresar datos del cliente.<br>2. Validar la información.<br>3. Guardar registro. |
| Flujos alternativos | - Cliente ya registrado en el sistema.<br>- Datos incompletos |
| Postcondiciones | Cliente registrado exitosamente |
| **Implementación** | `POST /api/clientes` · registro rápido en Nueva venta o formulario de clientes. Cédula duplicada rechazada. |

### CUV-09 — Registrar Pago de Crédito

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Registrar el pago parcial o total de un crédito pendiente. |
| Precondiciones | Debe existir un crédito activo asociado a un cliente. |
| Flujo principal | 1. Buscar cliente.<br>2. Seleccionar el crédito.<br>3. Ingresar el monto recibido.<br>4. Confirmar el pago.<br>5. El sistema actualiza el saldo pendiente. |
| Flujos alternativos | - Cliente no registrado.<br>2.1. Cliente con crédito pagado.<br>3.1. Monto recibido mayor a saldo pendiente |
| Postcondiciones | Pago registrado y saldo actualizado. |
| **Implementación** | `POST /api/creditos/{id}/pagos` · pantalla Créditos. |

### CUV-10 — Editar Venta (con restricciones)

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Modificar una venta únicamente bajo las restricciones establecidas por el negocio. |
| Precondiciones | Debe existir una venta editable y el vendedor debe tener permisos para modificarla. |
| Flujo principal | 1. Buscar la venta.<br>2. El sistema verifica si puede modificarse.<br>3. Realizar los cambios permitidos.<br>4. Guardar modificaciones. |
| Flujos alternativos | 2.1. Venta bloqueada por tiempo, estado o permisos.<br>3.1. Intento de modificar información restringida. |
| Postcondiciones | Venta actualizada o modificación rechazada. |
| **Implementación** | `PUT /api/ventas/{id}` · no se edita una venta cancelada ni una venta a crédito que ya tiene abonos; solo el administrador cambia la fecha o cancela ventas. |

### CUV-11 — Editar Producto (con restricciones)

| Campo | Descripción |
|---|---|
| Actor | Vendedor |
| Objetivo | Modificar únicamente la información del producto autorizada para el vendedor (por ejemplo, corregir existencias o información permitida). |
| Precondiciones | El producto debe existir y el vendedor debe contar con permisos para editarlo. |
| Flujo principal | 1. Buscar el producto.<br>2. El sistema verifica los permisos.<br>3. Modificar los campos permitidos.<br>4. Guardar cambios. |
| Flujos alternativos | 1.1. Producto inexistente.<br>2.1. El vendedor intenta modificar campos restringidos. |
| Postcondiciones | Información del producto actualizada o modificación denegada. |
| **Implementación** | `PUT /api/productos/{id}` · el vendedor edita datos y existencias (queda un ajuste en el kardex) pero no puede eliminar productos. |
