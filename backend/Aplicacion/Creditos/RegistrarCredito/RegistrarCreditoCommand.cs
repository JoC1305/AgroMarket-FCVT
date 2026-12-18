namespace Aplicacion.Creditos.RegistrarCredito;

public sealed record RegistrarCreditoCommand(
    Guid VentaId,
    Guid ClienteId,
    Guid UsuarioId,
    decimal Monto,
    DateTime FechaVencimiento,
    Guid? CuentaClientesPorCobrarId = null,
    Guid? CuentaVentasId = null
);
