using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
namespace Aplicacion.Compras.ObtenerCompras;
public sealed class ObtenerComprasQueryHandler(IRepositorioCompra repositorio) : IQueryHandler<ObtenerComprasQuery, IReadOnlyCollection<CompraDto>>
{
    public async Task<Result<IReadOnlyCollection<CompraDto>>> Handle(ObtenerComprasQuery query, CancellationToken cancellationToken = default)
    {
        var compras = await repositorio.ObtenerTodasAsync(query.ProveedorId, query.IncluirAnuladas, cancellationToken);
        return Result<IReadOnlyCollection<CompraDto>>.Exito(compras.Select(x => new CompraDto(x.Id, x.ProveedorId, x.PedidoId, x.Fecha, x.Total, x.Estado.ToString(), x.Detalles.Select(d => new DetalleCompraDto(d.ProductoId, d.Cantidad, d.PrecioCompra, d.Subtotal)).ToArray())).ToArray());
    }
}
