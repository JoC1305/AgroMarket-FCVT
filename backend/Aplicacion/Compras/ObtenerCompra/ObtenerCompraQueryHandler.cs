using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Compras.ObtenerCompras;
namespace Aplicacion.Compras.ObtenerCompra;
public sealed class ObtenerCompraQueryHandler(IRepositorioCompra repositorio) : IQueryHandler<ObtenerCompraQuery, CompraDto>
{
    public async Task<Result<CompraDto>> Handle(ObtenerCompraQuery query, CancellationToken cancellationToken = default)
    {
        var x = await repositorio.ObtenerPorIdAsync(query.Id, cancellationToken);
        return x is null ? Result<CompraDto>.Fallo(new Error("Compra.NoEncontrada", "La compra indicada no existe.")) : Result<CompraDto>.Exito(new CompraDto(x.Id, x.ProveedorId, x.PedidoId, x.Fecha, x.Total, x.Estado.ToString(), x.Detalles.Select(d => new DetalleCompraDto(d.ProductoId, d.Cantidad, d.PrecioCompra, d.Subtotal)).ToArray()));
    }
}
