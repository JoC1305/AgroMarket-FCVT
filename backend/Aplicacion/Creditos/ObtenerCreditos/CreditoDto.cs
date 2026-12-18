using Dominio.Entidades.Creditos;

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
    decimal MontoPagado,
    string Estado,
    int NumeroPagos,
    IReadOnlyCollection<PagoCreditoDto> Pagos
)
{
    public static CreditoDto Desde(Credito credito) => new(
        credito.Id,
        credito.VentaId,
        credito.ClienteId,
        credito.UsuarioId,
        credito.FechaApertura,
        credito.FechaVencimiento,
        credito.MontoOriginal,
        credito.SaldoPendiente,
        credito.MontoOriginal - credito.SaldoPendiente,
        credito.Estado.ToString(),
        credito.Pagos.Count,
        credito.Pagos
            .OrderBy(pago => pago.Fecha)
            .Select(pago => new PagoCreditoDto(pago.Id, pago.CreditoId, pago.Fecha, pago.Monto, pago.MetodoPago.ToString(), pago.Observacion))
            .ToArray()
    );
}

public sealed record PagoCreditoDto(Guid Id, Guid CreditoId, DateTime Fecha, decimal Monto, string MetodoPago, string Observacion);
