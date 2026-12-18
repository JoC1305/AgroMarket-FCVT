using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Gastos.ObtenerGastos;

public sealed class ObtenerGastosQueryHandler(IRepositorioGasto repositorio) : IQueryHandler<ObtenerGastosQuery, IReadOnlyCollection<GastoDto>>
{
    public async Task<Result<IReadOnlyCollection<GastoDto>>> Handle(ObtenerGastosQuery query, CancellationToken cancellationToken = default)
    {
        var gastos = await repositorio.ObtenerTodosAsync(query.Desde, query.Hasta, cancellationToken);
        return Result<IReadOnlyCollection<GastoDto>>.Exito(gastos.Select(GastoDto.Desde).ToArray());
    }
}
