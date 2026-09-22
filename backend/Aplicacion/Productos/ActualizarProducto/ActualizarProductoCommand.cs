namespace Aplicacion.Productos.ActualizarProducto;

public sealed record ActualizarProductoCommand(
    Guid Id,
    string CodigoBarras,
    string Nombre,
    decimal PrecioCompra,
    decimal PrecioVenta,
    Guid IdCategoria,
    string? Descripcion,
    int StockMinimo,
    bool Activo
);
