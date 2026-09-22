namespace Aplicacion.Productos.ObtenerProductos;

public sealed record ObtenerProductosQuery(
    string? CodigoBarras = null,
    string? Nombre = null,
    bool IncluirInactivos = false
);
