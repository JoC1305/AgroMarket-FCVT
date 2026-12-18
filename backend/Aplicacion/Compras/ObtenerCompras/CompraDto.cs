using Dominio.Entidades.Compras;

namespace Aplicacion.Compras.ObtenerCompras;

public sealed record CompraDto(
    Guid Id,
    Guid ProveedorId,
    Guid? PedidoId,
    DateTime Fecha,
    DateTime FechaEntrega,
    decimal Total,
    string Estado,
    IReadOnlyCollection<DetalleCompraDto> Detalles
)
{
    public static CompraDto Desde(Compra compra) => new(
        compra.Id,
        compra.ProveedorId,
        compra.PedidoId,
        compra.Fecha,
        compra.FechaEntrega,
        compra.Total,
        compra.Estado.ToString(),
        compra.Detalles.Select(d => new DetalleCompraDto(d.Id, d.CompraId, d.ProductoId, d.NombreProducto, d.CodigoBarras, d.Cantidad, d.PrecioCompra, d.Subtotal)).ToArray()
    );
}

public sealed record DetalleCompraDto(
    Guid Id,
    Guid CompraId,
    Guid? ProductoId,
    string NombreProducto,
    string CodigoBarras,
    int Cantidad,
    decimal PrecioCompra,
    decimal Subtotal
);
