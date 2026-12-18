using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Dominio.Entidades.Creditos;

namespace Aplicacion.Creditos.ObtenerCreditos;

/// <summary>
/// CU-10 Gestionar creditos: lista los creditos con su saldo e historial de pagos.
/// Antes de responder marca como vencidos los creditos cuya fecha limite ya paso.
/// </summary>
public sealed class ObtenerCreditosQueryHandler : IQueryHandler<ObtenerCreditosQuery, IReadOnlyCollection<CreditoDto>>
{
    private readonly IRepositorioCredito repositorioCredito;
    private readonly IUnidadDeTrabajo unidadDeTrabajo;

    public ObtenerCreditosQueryHandler(IRepositorioCredito repositorioCredito, IUnidadDeTrabajo unidadDeTrabajo)
    {
        this.repositorioCredito = repositorioCredito;
        this.unidadDeTrabajo = unidadDeTrabajo;
    }

    public async Task<Result<IReadOnlyCollection<CreditoDto>>> Handle(
        ObtenerCreditosQuery query,
        CancellationToken cancellationToken = default
    )
    {
        var creditos = await repositorioCredito.ObtenerTodosAsync(cancellationToken);
        if (MarcarVencidos(creditos, DateTime.UtcNow))
        {
            await unidadDeTrabajo.GuardarCambiosAsync(cancellationToken);
        }

        var resultado = creditos
            .Where(credito => !query.ClienteId.HasValue || credito.ClienteId == query.ClienteId)
            .Select(CreditoDto.Desde)
            .ToArray();

        return Result<IReadOnlyCollection<CreditoDto>>.Exito(resultado);
    }

    public static bool MarcarVencidos(IEnumerable<Credito> creditos, DateTime fechaReferencia)
    {
        var huboCambios = false;
        foreach (var credito in creditos)
        {
            var estadoAnterior = credito.Estado;
            credito.MarcarVencido(fechaReferencia);
            huboCambios |= estadoAnterior != credito.Estado;
        }

        return huboCambios;
    }
}
