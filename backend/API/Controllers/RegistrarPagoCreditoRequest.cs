using Dominio.Entidades.Ventas;

namespace Api.Controllers;

public sealed record RegistrarPagoCreditoRequest(
    decimal Monto,
    MetodoPago MetodoPago,
    Guid CuentaCajaBancoId,
    Guid CuentaClientesPorCobrarId,
    string? Observacion
);
