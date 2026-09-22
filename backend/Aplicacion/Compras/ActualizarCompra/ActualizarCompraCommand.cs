namespace Aplicacion.Compras.ActualizarCompra;
public sealed record ActualizarCompraCommand(Guid Id, Guid ProveedorId, Guid PedidoId, IReadOnlyCollection<DetalleActualizarCompraCommand> Detalles);
public sealed record DetalleActualizarCompraCommand(Guid ProductoId, int Cantidad, decimal PrecioCompra);
