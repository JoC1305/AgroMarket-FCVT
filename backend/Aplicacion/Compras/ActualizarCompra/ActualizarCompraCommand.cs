using Aplicacion.Compras.RegistrarCompra;

namespace Aplicacion.Compras.ActualizarCompra;

public sealed record ActualizarCompraCommand(
    Guid Id,
    Guid ProveedorId,
    DateTime? FechaEntrega,
    IReadOnlyCollection<DetalleRegistrarCompraCommand> Detalles
);
