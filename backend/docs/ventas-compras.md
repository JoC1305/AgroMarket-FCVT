# Ventas y compras

Todos los endpoints requieren el token JWT en la cabecera `Authorization: Bearer <token>` (se obtiene en `POST /api/auth/login`).
Las cuentas contables son opcionales: si no se envían, se usa el plan de cuentas predeterminado
(`Dominio/Entidades/Contabilidad/CuentasPredeterminadas.cs`).

## Ventas

### Registrar venta

`POST /api/ventas`

```json
{
  "metodoPago": "Efectivo",
  "esCredito": false,
  "clienteId": null,
  "detalles": [
    { "productoId": "00000000-0000-0000-0000-000000000010", "cantidad": 2, "precioUnitario": 1.5 }
  ]
}
```

- El usuario que registra la venta se toma del token; solo el administrador puede enviar `fecha`.
- Valida detalles y stock, descuenta el inventario, registra los movimientos de salida, crea el asiento contable
  (Caja y bancos o Clientes por cobrar contra Ventas), genera el número de factura `FACT-AAAAMMDD-XXXXXX`,
  deja la venta en estado `Completada` y publica el evento `VentaRegistrada`.
- **Venta a crédito**: `metodoPago` = `Credito` y `clienteId` obligatorio. El cliente no puede estar bloqueado.
  Se abre automáticamente el crédito con vencimiento a 30 días (o `fechaVencimientoCredito` si se envía).

### Editar y cancelar

- `PUT /api/ventas/{id}`: revierte el stock de la venta original, aplica los nuevos detalles, reversa y vuelve a crear
  el asiento y sincroniza el crédito. No se permite si la venta está cancelada o si su crédito ya tiene abonos.
- `DELETE /api/ventas/{id}` (solo administrador): cancela la venta, devuelve el stock, reversa el asiento y elimina el
  crédito asociado si no tiene abonos.
- `GET /api/ventas?incluirCanceladas=true`: incluye las canceladas en el listado.

## Compras

### Registrar compra

`POST /api/compras`

```json
{
  "proveedorId": "00000000-0000-0000-0000-000000000030",
  "fechaEntrega": "2026-12-20T00:00:00Z",
  "detalles": [
    { "productoId": "00000000-0000-0000-0000-000000000010", "cantidad": 5, "precioCompra": 1.1 },
    { "productoId": null, "nombreProducto": "Mantequilla 250 g", "codigoBarras": "7861000000055", "cantidad": 10, "precioCompra": 2.0 }
  ]
}
```

La compra queda en estado `Pendiente` y **no** cambia el stock. Un detalle puede no tener `productoId` cuando el producto
todavía no está registrado en el inventario.

### Cambiar estado (CU-07)

`PATCH /api/compras/{id}/estado` con `{ "estado": "Entregado" }` o `{ "estado": "Cancelado" }`.

| Transición | Efecto |
|---|---|
| Pendiente → Entregado | Suma el stock de cada producto, registra los movimientos de entrada y el asiento (Inventario contra Proveedores por pagar). Los detalles sin producto se enlazan por código de barras si el producto ya existe. |
| Pendiente → Cancelado | Solo cambia el estado. |
| Entregado → Cancelado | Revierte el stock y el asiento. |
| Cualquier otra | Se rechaza con `Compra.OperacionInvalida`. |

`PUT /api/compras/{id}` (solo administrador) edita una compra pendiente. `DELETE /api/compras/{id}` equivale a cancelarla.

## Domain events

`VentaRegistrada` se despacha con `IDomainEventDispatcher` después de guardar la unidad de trabajo.

## Migraciones EF Core

Migraciones en `Infraestructura/Persistencia/Migraciones`. La última, `CompletarModeloVinculacion`, agrega usuarios,
clientes, gastos y el plan de cuentas, y adapta compras y ventas (convierte los estados antiguos `Registrada`/`Anulada`).
La API las aplica sola al arrancar. Para hacerlo a mano:

```bash
dotnet ef database update --project Infraestructura --startup-project API --context ContextoDb
```

## Pruebas

```bash
dotnet test Aplicacion.Tests
```

Cubren ventas (contado, crédito, cliente bloqueado, cancelación, edición con abonos), compras (estados y stock),
créditos (abonos, saldo excedido, vencidos) y usuarios (inicio de sesión, duplicados, último administrador).
