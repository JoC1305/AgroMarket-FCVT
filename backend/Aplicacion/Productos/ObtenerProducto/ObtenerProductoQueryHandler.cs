using Aplicacion.Abstracciones.Persistencia;
using Aplicacion.Comun.CQRS;
using Aplicacion.Comun.Resultados;
using Aplicacion.Productos.ObtenerProductos;

namespace Aplicacion.Productos.ObtenerProducto;

public sealed class ObtenerProductoQueryHandler : IQueryHandler<ObtenerProductoQuery, ProductoDto>
{
    private readonly IRepositorioProducto repositorioProducto;

    public ObtenerProductoQueryHandler(IRepositorioProducto repositorioProducto)
    {
        this.repositorioProducto = repositorioProducto;
    }

    public async Task<Result<ProductoDto>> Handle(ObtenerProductoQuery query, CancellationToken cancellationToken = default)
    {
        var producto = await repositorioProducto.ObtenerPorIdAsync(query.Id, cancellationToken);
        if (producto is null)
        {
            return Result<ProductoDto>.Fallo(new Error("Producto.NoEncontrado", "El producto indicado no existe."));
        }

        return Result<ProductoDto>.Exito(new ProductoDto(
            producto.Id,
            producto.Codigo_Barras,
            producto.Nombre,
            producto.PrecioCompra,
            producto.PrecioVenta,
            producto.Ganancia,
            producto.Descripcion,
            producto.Stock,
            producto.StockMinimo,
            producto.Activo,
            producto.FechaCreacion,
            producto.IdCategoria
        ));
    }
}
