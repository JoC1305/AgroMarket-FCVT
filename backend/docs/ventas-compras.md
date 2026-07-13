# Ventas y compras

## Endpoints

### Registrar venta

`POST /api/ventas`

```json
{
  "usuarioId": "00000000-0000-0000-0000-000000000001",
  "metodoPago": "Efectivo",
  "esCredito": false,
  "detalles": [
    {
      "productoId": "00000000-0000-0000-0000-000000000010",
      "cantidad": 2,
      "precioUnitario": 1.5
    }
  ],
  "cuentaVentasId": "00000000-0000-0000-0000-000000000020",
  "cuentaCajaBancoId": "00000000-0000-0000-0000-000000000021",
  "cuentaClientesPorCobrarId": null
}
```

El caso de uso valida detalles, descuenta stock, registra movimientos de salida, crea asiento contable, persiste la venta y publica `VentaRegistrada`.

Para ventas a credito, `metodoPago` debe ser `Credito`, `esCredito` debe ser `true` y se debe enviar `cuentaClientesPorCobrarId`.

### Registrar compra

`POST /api/compras`

```json
{
  "proveedorId": "00000000-0000-0000-0000-000000000030",
  "pedidoId": "00000000-0000-0000-0000-000000000031",
  "detalles": [
    {
      "productoId": "00000000-0000-0000-0000-000000000010",
      "cantidad": 5,
      "precioCompra": 1.1
    }
  ],
  "cuentaInventarioId": "00000000-0000-0000-0000-000000000040",
  "cuentaProveedoresPorPagarId": "00000000-0000-0000-0000-000000000041"
}
```

El caso de uso valida detalles, aumenta stock, registra movimientos de entrada, crea asiento contable y persiste la compra.

## Domain events

Se agregaron las abstracciones base `IDomainEvent` y `DomainEvent`, el evento `VentaRegistrada` y el contrato `IDomainEventDispatcher`.

El handler de ventas despacha los eventos luego de guardar los cambios de la unidad de trabajo y limpia la cola del agregado.

## Migraciones EF Core

Se agrego la migracion:

`Infraestructura/Persistencia/Migraciones/20260708225029_AgregarVentasComprasInventarioContabilidad.cs`

Aplicar cambios:

```bash
dotnet ef database update --project Infraestructura --startup-project API --context ContextoDb
```

Revertir la ultima migracion durante desarrollo:

```bash
dotnet ef migrations remove --project Infraestructura --startup-project API --context ContextoDb
```

## Pruebas

Las pruebas unitarias criticas estan en `Aplicacion.Tests` y cubren:

- registro de venta con salida de inventario, asiento contable y evento de dominio
- fallo de venta por stock insuficiente
- registro de compra con entrada de inventario y asiento contable

Ejecucion:

```bash
dotnet test
```
