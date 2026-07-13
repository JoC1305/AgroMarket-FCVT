using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Creditos.ObtenerCreditos;

public sealed class ObtenerCreditosQueryHandler : IQueryHandler<ObtenerCreditosQuery, IReadOnlyCollection<CreditoDto>>
{
    private readonly IRepositorioCredito repositorioCredito;

    public ObtenerCreditosQueryHandler(IRepositorioCredito repositorioCredito)
    {
        this.repositorioCredito = repositorioCredito;
    }

    public async Task<Result<IReadOnlyCollection<CreditoDto>>> Handle(
        ObtenerCreditosQuery query,
        CancellationToken cancellationToken = default
    )
    {
        var creditos = await repositorioCredito.ObtenerTodosAsync(cancellationToken);
        var resultado = creditos
            .Select(credito => new CreditoDto(
                credito.Id,
                credito.VentaId,
                credito.ClienteId,
                credito.UsuarioId,
                credito.FechaApertura,
                credito.FechaVencimiento,
                credito.MontoOriginal,
                credito.SaldoPendiente,
                credito.Estado.ToString(),
                credito.Pagos.Count
            ))
            .ToArray();

        return Result<IReadOnlyCollection<CreditoDto>>.Exito(resultado);
    }
}
