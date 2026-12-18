using Dominio.Entidades.Ventas;

namespace Aplicacion.Creditos.RegistrarPagoCredito;

public sealed record RegistrarPagoCreditoCommand(
    Guid CreditoId,
    decimal Monto,
    MetodoPago MetodoPago,
    Guid? CuentaCajaBancoId,
    Guid? CuentaClientesPorCobrarId,
    string? Observacion
);
