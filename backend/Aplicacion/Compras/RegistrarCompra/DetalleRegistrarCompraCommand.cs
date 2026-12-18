namespace Aplicacion.Compras.RegistrarCompra;

/// <summary>
/// Linea de compra. El producto puede no existir aun en el inventario; en ese caso
/// se envia solo el nombre (y el codigo de barras si lo tiene).
/// </summary>
public sealed record DetalleRegistrarCompraCommand(
    Guid? ProductoId,
    int Cantidad,
    decimal PrecioCompra,
    string? NombreProducto = null,
    string? CodigoBarras = null
);
