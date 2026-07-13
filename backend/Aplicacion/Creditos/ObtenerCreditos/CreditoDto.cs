namespace Aplicacion.Creditos.ObtenerCreditos;

public sealed record CreditoDto(
    Guid Id,
    Guid VentaId,
    Guid ClienteId,
    Guid UsuarioId,
    DateTime FechaApertura,
    DateTime FechaVencimiento,
    decimal MontoOriginal,
    decimal SaldoPendiente,
    string Estado,
    int NumeroPagos
);
