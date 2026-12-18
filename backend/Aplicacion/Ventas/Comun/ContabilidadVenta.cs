using Dominio.Entidades.Contabilidad;
using Dominio.Entidades.Ventas;

namespace Aplicacion.Ventas.Comun;

/// <summary>
/// Genera los asientos contables de una venta usando el plan de cuentas predeterminado.
/// Venta al contado: Caja y bancos (debe) contra Ventas (haber).
/// Venta a credito: Clientes por cobrar (debe) contra Ventas (haber).
/// </summary>
internal static class ContabilidadVenta
{
    public static AsientoContable CrearAsientoVenta(
        Venta venta,
        Guid? cuentaVentasId = null,
        Guid? cuentaCajaBancoId = null,
        Guid? cuentaClientesPorCobrarId = null
    )
    {
        var asiento = AsientoContable.Crear($"Registro de venta {venta.NumeroFactura}");
        asiento.AgregarDetalle(CuentaDebito(venta.MetodoPago, cuentaCajaBancoId, cuentaClientesPorCobrarId), venta.Total, 0);
        asiento.AgregarDetalle(cuentaVentasId ?? CuentasPredeterminadas.Ventas, 0, venta.Total);
        return asiento;
    }

    public static AsientoContable CrearAsientoReverso(Guid ventaId, string numeroFactura, MetodoPago metodoPago, decimal total, string motivo)
    {
        var asiento = AsientoContable.Crear($"{motivo} de venta {numeroFactura}");
        asiento.AgregarDetalle(CuentasPredeterminadas.Ventas, total, 0);
        asiento.AgregarDetalle(CuentaDebito(metodoPago, null, null), 0, total);
        return asiento;
    }

    private static Guid CuentaDebito(MetodoPago metodoPago, Guid? cuentaCajaBancoId, Guid? cuentaClientesPorCobrarId)
    {
        return metodoPago == MetodoPago.Credito
            ? cuentaClientesPorCobrarId ?? CuentasPredeterminadas.ClientesPorCobrar
            : cuentaCajaBancoId ?? CuentasPredeterminadas.CajaBancos;
    }
}
