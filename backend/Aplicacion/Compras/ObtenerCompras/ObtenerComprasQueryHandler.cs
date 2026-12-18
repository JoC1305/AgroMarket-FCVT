using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;

namespace Aplicacion.Compras.ObtenerCompras;

public sealed class ObtenerComprasQueryHandler(IRepositorioCompra repositorio) : IQueryHandler<ObtenerComprasQuery, IReadOnlyCollection<CompraDto>>
{
    public async Task<Result<IReadOnlyCollection<CompraDto>>> Handle(ObtenerComprasQuery query, CancellationToken cancellationToken = default)
    {
        var compras = await repositorio.ObtenerTodasAsync(query.ProveedorId, query.IncluirCanceladas, cancellationToken);
        return Result<IReadOnlyCollection<CompraDto>>.Exito(compras.Select(CompraDto.Desde).ToArray());
    }
}
