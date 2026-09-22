namespace Aplicacion.Compras.ObtenerCompras;

public sealed record CompraDto(Guid Id, Guid ProveedorId, Guid PedidoId, DateTime Fecha, decimal Total, string Estado, IReadOnlyCollection<DetalleCompraDto> Detalles);
public sealed record DetalleCompraDto(Guid ProductoId, int Cantidad, decimal PrecioCompra, decimal Subtotal);
