using Dominio.Entidades.Ventas;

namespace Aplicacion.Ventas.RegistrarVenta;

/// <summary>
/// Datos para registrar una venta (CU-05 administrador / CU-02 vendedor).
/// Las cuentas contables son opcionales: si no se envian se usa el plan de cuentas predeterminado.
/// </summary>
public sealed record RegistrarVentaCommand(
    Guid UsuarioId,
    MetodoPago MetodoPago,
    bool? EsCredito,
    IReadOnlyCollection<DetalleRegistrarVentaCommand> Detalles,
    Guid? ClienteId = null,
    DateTime? Fecha = null,
    DateTime? FechaVencimientoCredito = null,
    Guid? CuentaVentasId = null,
    Guid? CuentaCajaBancoId = null,
    Guid? CuentaClientesPorCobrarId = null
);
