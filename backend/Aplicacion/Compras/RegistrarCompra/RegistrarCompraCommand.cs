namespace Aplicacion.Compras.RegistrarCompra;

public sealed record RegistrarCompraCommand(
    Guid ProveedorId,
    DateTime? FechaEntrega,
    IReadOnlyCollection<DetalleRegistrarCompraCommand> Detalles,
    Guid? PedidoId = null
);
