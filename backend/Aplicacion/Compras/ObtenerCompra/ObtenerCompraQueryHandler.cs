using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Compras.ObtenerCompras;

namespace Aplicacion.Compras.ObtenerCompra;

public sealed class ObtenerCompraQueryHandler(IRepositorioCompra repositorio) : IQueryHandler<ObtenerCompraQuery, CompraDto>
{
    public async Task<Result<CompraDto>> Handle(ObtenerCompraQuery query, CancellationToken cancellationToken = default)
    {
        var compra = await repositorio.ObtenerPorIdAsync(query.Id, cancellationToken);
        return compra is null
            ? Result<CompraDto>.Fallo(new Error("Compra.NoEncontrada", "La compra indicada no existe."))
            : Result<CompraDto>.Exito(CompraDto.Desde(compra));
    }
}
